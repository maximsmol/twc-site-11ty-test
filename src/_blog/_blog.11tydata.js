import path from "node:path";

import { DateTime } from "luxon";

const dateRe = /^(\d{4})-(\d{2})-(\d{2})-(.*)$/;

export default {
  tags: ["blog"],
  layout: "newsletter",
  permalink({ date, title, page: { inputPath } }) {
    const parsed = path.parse(inputPath);
    if (date != null)
      return `/blog/${date.getFullYear()}/${date.getMonth()}/${date.getDay()}/${this.slugify(parsed.name)}`;

    const m = dateRe.exec(parsed.name);
    if (m == null)
      throw new Error(
        `Could not parse blog date from filename: ${parsed.name}`,
      );
    return `/blog/${m[1]}/${m[2]}/${m[3]}/${this.slugify(m[4])}`;
  },
};
