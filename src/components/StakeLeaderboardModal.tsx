import React from 'react';
import { Trophy } from 'lucide-react';
import { Story } from '../types';
import {
  ParchmentModalShell,
  ParchmentScrollBox,
  StoryCoverArt,
  VermilionSealButton,
} from './ParchmentUI';

interface StakeLeaderboardModalProps {
  stories: Story[];
  userStakes: Record<string, number>;
  inkBalance: number;
  onClose: () => void;
  onSelectStory: (story: Story) => void;
  onQuickStake: (storyId: string, amount: number) => boolean;
  onLoadSampleStories: () => void;
}

export const StakeLeaderboardModal: React.FC<StakeLeaderboardModalProps> = ({
  stories,
  userStakes,
  inkBalance,
  onClose,
  onSelectStory,
  onQuickStake,
  onLoadSampleStories,
}) => {
  const ranked = [...stories].sort(
    (a, b) =>
      b.stakedInk + (userStakes[b.id] || 0) - (a.stakedInk + (userStakes[a.id] || 0))
  );

  return (
    <ParchmentModalShell
      title="Bảng xếp hạng Top Stake"
      subtitle={`Khả dụng: ${inkBalance.toLocaleString('en-US')} INK · Chia sẻ doanh thu theo APY`}
      onClose={onClose}
      headerRight={<Trophy className="h-5 w-5 text-[#9a7736]" />}
    >
      <div className="space-y-2.5">
        {ranked.length === 0 ? (
          <ParchmentScrollBox className="space-y-3 p-4">
            <p className="text-[14px] text-[#231f1a]">
              Chưa có truyện nào trên sổ cái để xếp hạng Stake.
            </p>
            <VermilionSealButton onClick={onLoadSampleStories}>
              Nạp 6 bộ truyện Web3 mẫu
            </VermilionSealButton>
          </ParchmentScrollBox>
        ) : (
          ranked.map((story, idx) => {
            const myStake = userStakes[story.id] || 0;
            const total = story.stakedInk + myStake;
            return (
              <ParchmentScrollBox
                key={story.id}
                className="flex items-center justify-between gap-3 p-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectStory(story);
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                >
                  <span className="font-mono-web3 w-7 shrink-0 text-[15px] font-bold text-[#8e1711]">
                    #{idx + 1}
                  </span>
                  <div className="w-11 shrink-0">
                    <StoryCoverArt
                      variant={story.coverVariant}
                      sealText={story.sealText}
                      title={story.title}
                      format={story.format}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif-literary truncate text-[15px] font-semibold text-[#1e1b18]">
                      {story.title}
                    </p>
                    <p className="text-[12px] text-[#4e463c]">
                      {story.author} · APY {story.apyPercent}%
                      {myStake > 0 ? ` · Của bạn: ${myStake} INK` : ''}
                    </p>
                  </div>
                </button>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="font-mono-web3 text-[13px] font-semibold text-[#1e1b18]">
                    {total.toLocaleString('en-US')} INK
                  </span>
                  <VermilionSealButton
                    onClick={() => onQuickStake(story.id, 25)}
                    className="!min-h-[32px] !px-3 !py-1 !text-[11.5px]"
                  >
                    +25 INK
                  </VermilionSealButton>
                </div>
              </ParchmentScrollBox>
            );
          })
        )}
      </div>
    </ParchmentModalShell>
  );
};
