// 議案ごとの個別サムネイル画像がある議案のslug一覧。
// 画像本体は bill-images/<slug>.b64（WebPのbase64）。
// ここに無い議案は分野共通画像（field-<分野>.webp）で表示する。
// 呉市版は分野共通フォールバックで開始し、個別画像は後段で追加する。
export const billImageSlugs = new Set<string>([]);
