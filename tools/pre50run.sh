#!/bin/bash
# usage: bash tools/pre50run.sh <siteDir> <N> [statN] [ids,…]  → writes <siteDir>/js/data/pre.js (the 1:1 win-rate table; N=10000 for a release)
# 12 parts run at once (pre50.js), then they are joined here. Run it in the background: 10000 a pair takes several minutes.
T=$(cd "$(dirname "$0")" && pwd)
SITE=$(cd "$1" && (pwd -W 2>/dev/null || pwd)); N=$2; SN=${3:-200}; ONLY=${4:-}
# (V8) ids: only their pairs are worked out again, the others keep what pre.js has. For when nothing else has changed (compare the engines first)
W=$(cd "$(mktemp -d)" && (pwd -W 2>/dev/null || pwd)) # pwd -W: Git Bash on Windows, a path Node can read
for p in 0 1 2 3 4 5 6 7 8 9 10 11; do node "$T/pre50.js" "$SITE" $N $p 12 $SN $ONLY > "$W/pre_part$p.json" & done; wait
node -e "
const fs=require('fs'),E=require('$SITE/js/engine.js');const ids=E.CHAR_IDS;const m={},C={};const only='$ONLY',old=only?new Function(fs.readFileSync('$SITE/js/data/pre.js','utf8')+';return PRE')():null;if(old&&old.n!==$N)throw new Error('pre.js was made with '+old.n+' fights a pair');for(const id of ids){m[id]=old&&old.m[id]?Object.assign({},old.m[id]):{};C[id]={dmg:0,acts:0,heal:0,bf:0,turns:0,g:0};}
for(let p=0;p<12;p++){const o=JSON.parse(fs.readFileSync('$W/pre_part'+p+'.json','utf8'));for(const [k,v] of Object.entries(o.m)){const [a,b]=k.split('|');m[a][b]=Math.round(v*10)/10;m[b][a]=Math.round((100-v)*10)/10;}for(const id of ids)for(const k in C[id])C[id][k]+=o.c[id][k];}
const c={};for(const id of ids){const x=C[id];c[id]={dpa:Math.round(x.dmg/Math.max(1,x.acts)),heal:Math.round(x.heal/Math.max(1,x.g)),bf:Math.round(x.bf/Math.max(1,x.g)*10)/10,turns:Math.round(x.turns/Math.max(1,x.g)*10)/10};}
const PRE={n:$N,m,c};
fs.writeFileSync('$SITE/js/data/pre.js',\"'use strict';\n// precomputed balance data: the 1:1 win-rate matrix (m), fights per pair (n), per-fighter numbers (c)\nconst PRE = \"+JSON.stringify(PRE)+';\n');
const avg=id=>Object.values(m[id]).reduce((s,x)=>s+x,0)/(ids.length-1);
console.log(ids.slice().sort((a,b)=>avg(b)-avg(a)).map(id=>id+' '+avg(id).toFixed(1)).join(' | '));
console.log(JSON.stringify(c).slice(0,300));
"
rm -rf "$W"
