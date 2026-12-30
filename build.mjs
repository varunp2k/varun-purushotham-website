import {mkdirSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs'
const out = 'build'
mkdirSync(out+'/fonts',{recursive:true})
for (const file of [
  'desk.svg','mark.svg','share.png','robots.txt','sitemap.xml',
  'fonts/inter-latin-wght-normal.woff2','fonts/ibm-plex-mono-latin-500-normal.woff2',
  'fonts/ibm-plex-mono-LICENSE.txt','fonts/inter-LICENSE.txt'
]){
  copyFileSync('public/'+file,out+'/'+file)
}
const html = readFileSync('public/index.html','utf8').replace(/<script>.*?<\/script>\s*/,'')
const css = readFileSync('public/style.css','utf8').split('\n').filter(line=>! /\.(grid|night|flow|plain)\b/.test(line)).join('\n')
writeFileSync(out+'/index.html',html)
writeFileSync(out+'/style.css',css)
writeFileSync(out+'/404.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>Page not found</title><h1>Page not found</h1><a href="/">Back to Varun Purushotham</a></html>')
