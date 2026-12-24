fx_version 'cerulean'
game 'gta5'
lua54 'yes'
author 'sanyo'
description 'Loading screen'
version '1.0.0'

server_script 'server.lua'

files {
  'assets/**',
  'html/*'
}

loadscreen {
  'html/index.html'
}

loadscreen_cursor 'yes'
loadscreen_manual_shutdown 'yes'
