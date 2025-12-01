import path from "node:path";
import * as sass from "sass";
import { DateTime } from "luxon";
import memoize from "memoize";
import YAML from "yaml";

const timeZone = "America/New_York";

export default (cfg) => {
  cfg.setInputDirectory("src");
  cfg.setLayoutsDirectory("_layouts");
  // cfg.add("_layouts");

  cfg.addPassthroughCopy("src/assets");

  cfg.addDataExtension("yml", YAML.parse);
  cfg.addDataExtension("yaml", YAML.parse);

  cfg.setLiquidOptions({
    dynamicPartials: false,
    strictFilters: false,
    jekyllInclude: true,
    // greedy: false,
  });
  cfg.configureErrorReporting({ allowMissingExtensions: true });

  cfg.addDateParsing(function (x) {
    if (x == null) return;

    let res;
    if (x instanceof Date)
      res = DateTime.fromJSDate(x, { zone: "utc" }).setZone(timeZone, {
        keepLocalTime: true,
      });
    else if (typeof x === "string")
      res = DateTime.fromFormat(x, "yyyy-MM-dd hh:mm", { zone: timeZone });
    else throw new Error(`Invalid date: ${x} in ${this.page.inputPath}`);

    if (!res.isValid)
      throw new Error(
        `Invalid \`date\` value (${x}) is invalid for ${this.page.inputPath}: ${res.invalidReason}`,
      );

    return res;
  });

  cfg.addFilter(
    "scssify",
    memoize(function (content) {
      const parsed = path.parse(this.page.inputPath);
      const res = sass.compileString(content, {
        loadPaths: [parsed.dir ?? ".", this.eleventy.directories.includes],
      });
      // todo(maximsmol): does this need addDependencies somehow?

      return res.css;
    }),
  );
  cfg.addLiquidTag("link", (liquid) => ({
    parse: function (tagToken, remainTokens) {
      this.path = tagToken.args;
    },
    render: async function (ctx) {
      const res = cfg
        .getFilter("inputPathToUrl")
        .call(ctx.environments, this.path);
      if (res == null) throw new Error(`{% link ${this.path} %} not found`);

      return res.url;
    },
  }));

  cfg.addGlobalData("eleventyComputed.site", (a) => (data) => ({
    ...data.collections,
    time: new Date(),
    header_links: [
      {url: "/subscribe", text: "Join"},
      {url: "/events", text: "Events"},
      {url: "/chapters", text: "Chapters"}
    ],
    links: [
      {url: "/subscribe", text: "Join"},
      {url: "/events", text: "Events"},
      {url: "/blog", text: "Blog"},
      {url: "/chapters", text: "Chapters"},
      {url: "/community-guide", text: "Community Guide"},
      {url: "/job-board", text: "Union Job Board"},
      {url: "/press", text: "Press mentions"},
      {url: "/security", text: "Security Tips"}
    ],
    data: {
      chapters: data.chapters,
      press: data.press
    }
  }));

  cfg.addLiquidFilter(
    "all_time_zones",
    function (x) {
      const dt = DateTime.fromJSDate(x)
      return dt.toFormat("dd LLLL yyyy – h:mm") + dt.toFormat("a").toLowerCase() + dt.toFormat(" ZZZZ");
    },
  );
};
