import React from 'react';
import { Trophy, X } from 'lucide-react';
import { Story } from '../types';
import { ParchmentScrollBox, StoryCoverArt } from './ParchmentUI';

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
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Bảng xếp hạng Stake"
    >
      <div className="parchment-canvas flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border-2 border-[#2a241e] shadow-2xl sm:rounded-lg">
        <div className="flex items-center justify-between border-b border-[#2a241e]/20 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#9a7736]" />
            <h2 className="font-serif-literary text-[19px] font-bold text-[#1e1b18]">
              Bảng xếp hạng Top Stake
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng stake"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#1e1b18] hover:bg-[#1e1b18]/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
          <p className="text-[13px] text-[#4e463c]">
            Số dư khả dụng:{' '}
            <span className="font-mono-web3 font-semibold text-[#1e1b18]">
              {inkBalance.toLocaleString('en-US')} INK
            </span>{' '}
            · Stake vào truyện để nhận chia sẻ doanh thu đọc chương theo APY.
          </p>

          {ranked.length === 0 ? (
            <ParchmentScrollBox className="space-y-3 p-4">
              <p className="text-[14px] text-[#231f1a]">
                Chưa có truyện nào trên sổ cái để xếp hạng Stake.
              </p>
              <button
                type="button"
                onClick={onLoadSampleStories}
                className="vermilion-brush-btn inline-flex min-h-[38px] items-center rounded-full px-4 py-1.5 text-[13px] font-medium cursor-pointer"
              >
                Nạp 6 bộ truyện Web3 mẫu
              </button>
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
                    <span className="font-mono-web3 w-6 shrink-0 text-[15px] font-bold text-[#8e1711]">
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

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-mono-web3 text-[13px] font-semibold text-[#1e1b18]">
                      {total.toLocaleString('en-US')} INK
                    </span>
                    <button
                      type="button"
                      onClick={() => onQuickStake(story.id, 25)}
                      className="vermilion-brush-btn rounded-full px-3 py-1 text-[11.5px] font-medium cursor-pointer"
                    >
                      +25 INK
                    </button>
                  </div>
                </ParchmentScrollBox>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
