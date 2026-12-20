import {
  DEFAULT_DIFFICULTY,
  type DifficultyLevelEnum,
} from "../../shared/types";

/**
 * 県版試作では単一難易度に固定する（静的生成のためCookieを読まない）。
 */
export async function getDifficultyLevel(): Promise<DifficultyLevelEnum> {
  return DEFAULT_DIFFICULTY;
}
