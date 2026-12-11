# Inkfold

A Hexo 7 theme for a paginated, Markdown-first blog. The masthead follows the system theme, with connected stars at night and plain blue-white paper by day. The sidebar draws categories, tags, and archive months from Hexo. The category horizon is an original inline SVG.

Install this repository under `themes/inkfold` in a Hexo site with `hexo-renderer-ejs`, the archive, category, tag and index generators, and monthly archives enabled. Set `theme: inkfold` in the site configuration and run the site’s normal build. Post and page URLs are controlled by Hexo. Posts with a More marker use Hexo’s excerpt on the index and link to the full article. Other posts display in full.

Site-specific options belong in `_config.inkfold.yml` at the site root. See the theme's `_config.yml` for the optional fields. English and Chinese interface translations are included. The edition link opens the configured companion site. Search uses a Google query scoped to the current site domain.

For a site that publishes a prebuilt directory, importing a tagged theme revision with `git subtree` keeps a fresh source checkout buildable. Subsequent theme updates can be pulled into the same prefix. A deployment and a theme release are independent operations.
