#!/usr/bin/env bash
# Builds one real page per case study (work/<slug>.html) from project.html,
# with its own title, description, share image, canonical address and
# structured data baked into the HTML, so search engines and link previews
# see them without running JavaScript. The case-study body itself is still
# rendered by js/project.js from js/projects.js.
#
# Run from the site folder after changing project.html or a project's text:
#   bash tools/build-case-pages.sh
# Then add the page to sitemap.xml if it is a new project.
set -euo pipefail
cd "$(dirname "$0")/.."
SITE=https://victoradetona.com
mkdir -p work

# slug | project name | page title | description (no "&" or "|") | year-month | share-image alt | project keywords
while IFS='|' read -r slug name title desc date alt pkw; do
  [ -z "$slug" ] && continue
  url="$SITE/work/$slug"
  img="$SITE/assets/og/$slug.jpg?v=1"
  kw="$pkw, Victor Adetona, brand identity designer, brand designer Lagos, brand identity case study, visual identity design, logo design"
  ld=$(cat <<EOF
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "name": "$name",
    "headline": "$title",
    "description": "$desc",
    "url": "$url",
    "image": "$SITE/assets/og/$slug.jpg",
    "dateCreated": "$date",
    "genre": "Brand identity design",
    "keywords": "$kw",
    "creator": { "@type": "Person", "@id": "$SITE/#person", "name": "Victor Adetona", "url": "$SITE/" },
    "isPartOf": { "@id": "$SITE/#website" }
  }
  </script>
EOF
)
  printf '%s\n' "$ld" > work/.ld.tmp
  sed -e "s|<meta charset=\"utf-8\">|<meta charset=\"utf-8\">\n  <base href=\"/\">|" \
      -e "s|<title>[^<]*</title>|<title>$title</title>|" \
      -e "s|\(<meta name=\"description\" content=\"\)[^\"]*\">|\1$desc\">\n  <meta name=\"keywords\" content=\"$kw\">|" \
      -e "s|\(<meta property=\"og:type\" content=\"\)[^\"]*|\1article|" \
      -e "s|\(<meta property=\"og:title\" content=\"\)[^\"]*|\1$title|" \
      -e "s|\(<meta property=\"og:description\" content=\"\)[^\"]*|\1$desc|" \
      -e "s|\(<meta property=\"og:url\" content=\"\)[^\"]*\">|\1$url\">\n  <link rel=\"canonical\" href=\"$url\">|" \
      -e "s|\(<meta property=\"og:image\" content=\"\)[^\"]*|\1$img|" \
      -e "s|\(<meta property=\"og:image:alt\" content=\"\)[^\"]*|\1$alt|" \
      -e "s|\(<meta name=\"twitter:image\" content=\"\)[^\"]*|\1$img|" \
      -e "s|\(<meta name=\"twitter:title\" content=\"\)[^\"]*|\1$title|" \
      -e "s|\(<meta name=\"twitter:description\" content=\"\)[^\"]*|\1$desc|" \
      -e "/<meta name=\"robots\" content=\"noindex, follow\">/d" \
      -e "s|<a class=\"skip-link\" href=\"#main\">|<a class=\"skip-link\" href=\"work/$slug#main\">|" \
      -e "/^<\/head>/{
r work/.ld.tmp
N
}" \
      -e "s|<body data-page=\"project\">|<body data-page=\"project\" data-slug=\"$slug\">|" \
      project.html > "work/$slug.html"
  echo "built work/$slug.html"
done <<'DATA'
riskoff|Riskoff Cleaning|Riskoff Cleaning — Visual Identity Case Study · Victor Adetona|A trustworthy visual identity, motion and pitch deck for Riskoff Cleaning, a professional cleaning and hospitality management company. Brand identity case study by Victor Adetona.|2025-07|Riskoff Cleaning logo on a soft blue background|Riskoff Cleaning, cleaning company branding, cleaning company logo, service business brand identity, pitch deck design, logo animation
handy-helpa|Handy Helpa|Handy Helpa — Brand Identity and Strategy Case Study · Victor Adetona|Brand identity and strategy for Handy Helpa, a platform for hiring verified skilled workers across Africa. Brand identity case study by Victor Adetona.|2025-11|Handy Helpa campaign posters featuring skilled workers|Handy Helpa, brand strategy, marketplace branding, startup brand identity, African startup branding, app branding
path-os|Path OS|Path OS — Branding Case Study · Victor Adetona|Branding for Path OS, an AI-powered platform that helps young tech talent find the right career path. Brand identity case study by Victor Adetona.|2026-06|Path OS app icon on a phone home screen|Path OS, tech startup branding, AI startup brand identity, app icon design, edtech branding, career platform branding
dircas|Dircas|Dircas — Branding and Illustration Case Study · Victor Adetona|Branding and illustration for Dircas, a mental-health platform that makes care easier for patients and healthcare professionals. Case study by Victor Adetona.|2024-07|Dircas brand identity across posters, app and stationery|Dircas, healthtech branding, mental health brand identity, brand illustration, health app branding
designed-by-jey|Designed by Jey|Designed by Jey — Visual Identity Case Study · Victor Adetona|Visual identity for Designed by Jey, an interior design and construction brand that turns spaces into timeless work. Brand identity case study by Victor Adetona.|2025-03|Designed by Jey billboard on a modern building|Designed by Jey, interior design branding, construction company branding, architecture brand identity, luxury brand identity
DATA
rm -f work/.ld.tmp
