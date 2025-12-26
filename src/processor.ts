import he from "he";
import striptags from "striptags";

export function process(htmlContent: string) {
  const textContent = he.decode(striptags(htmlContent));

  const emDashesCount = (textContent.match(/[-\u2010\u2015\u2212\u2043]\s/g) || []).length;
  if (emDashesCount > 3) {
    console.log(textContent);
  }
}
