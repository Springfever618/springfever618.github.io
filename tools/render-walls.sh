#!/bin/zsh
# 把 wall.html 的每面墙烘焙成三维房间贴图，并生成点击区域数据。
# 用法：先在 中控台 目录开本地服务（端口 8795），再运行 zsh tools/render-walls.sh
set -e
cd "${0:A:h}/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
BASE="http://127.0.0.1:8795/%E4%B8%AA%E4%BA%BA%E7%BD%91%E7%AB%99"
for w in $(node -e 'global.window={};require("./wall-data.js");console.log(Object.keys(window.WALLS).join(" "))'); do
  tmp=$(mktemp -d)
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=1600,1000 --virtual-time-budget=4000 --screenshot="$tmp/$w.png" "$BASE/wall.html?w=$w&render=1" >/dev/null 2>&1
  sips -s format jpeg -s formatOptions 84 "$tmp/$w.png" --out "assets/walls/$w.jpg" >/dev/null
  rm -r "$tmp"
  echo "rendered $w"
done
node tools/wall-json.js
