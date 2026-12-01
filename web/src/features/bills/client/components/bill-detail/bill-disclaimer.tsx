export function BillDisclaimer() {
  return (
    <div className="space-y-6 pt-4 pb-10">
      {/* データの出典について */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-black">掲載コンテンツについて</h3>
        <p className="text-xs leading-relaxed text-mirai-text-note">
          載せている議案の情報は、東広島市議会が出している議案・会議録・議会だよりなどの公開情報をもとに、内容を整理したものです。
        </p>
        <p className="text-xs leading-relaxed text-mirai-text-note">
          一般質問の答えの要旨は、会議録または議会だよりに載った答弁をもとに整理したもので、会議録の言葉を一言一句そのまま写したものではありません。要旨が出ていない項目は、そのことを表示しています。
        </p>
      </div>

      {/* 掲載コンテンツについての免責事項 */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-black">免責事項</h3>
        <p className="text-xs leading-relaxed text-mirai-text-note">
          このサイトの情報は、できる限り正確で新しいものを載せるよう努めていますが、必ず正しいこと、すべてそろっていること、すぐに反映されることを約束するものではありません。また、AIチャットは、正しくない答えや誤解を招く答えを出すことがあります。正確な情報は、公式文書や元の資料でご確認ください。
        </p>
      </div>
    </div>
  );
}
