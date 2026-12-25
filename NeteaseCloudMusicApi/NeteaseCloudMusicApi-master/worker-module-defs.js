// Cloudflare Workers 使用的接口模块表：仅引入前端项目实际用到的接口，
// 避免打包依赖 fs / child_process / music-metadata 等 Workers 不兼容的模块。
import homepage_block_page from './module/homepage_block_page.js'
import banner from './module/banner.js'
import personalized from './module/personalized.js'
import personalized_newsong from './module/personalized_newsong.js'
import album_newest from './module/album_newest.js'
import top_song from './module/top_song.js'
import playlist_catlist from './module/playlist_catlist.js'
import top_playlist_highquality from './module/top_playlist_highquality.js'
import top_playlist from './module/top_playlist.js'
import playlist_detail from './module/playlist_detail.js'
import playlist_track_all from './module/playlist_track_all.js'
import comment_playlist from './module/comment_playlist.js'
import search_hot from './module/search_hot.js'
import search_default from './module/search_default.js'
import search from './module/search.js'
import song_url from './module/song_url.js'
import lyric from './module/lyric.js'
import user_detail from './module/user_detail.js'
import user_playlist from './module/user_playlist.js'
import mv_all from './module/mv_all.js'

export default [
  { identifier: 'homepage_block_page', route: '/homepage/block/page', module: homepage_block_page },
  { identifier: 'banner', route: '/banner', module: banner },
  { identifier: 'personalized', route: '/personalized', module: personalized },
  { identifier: 'personalized_newsong', route: '/personalized/newsong', module: personalized_newsong },
  { identifier: 'album_newest', route: '/album/newest', module: album_newest },
  { identifier: 'top_song', route: '/top/song', module: top_song },
  { identifier: 'playlist_catlist', route: '/playlist/catlist', module: playlist_catlist },
  { identifier: 'top_playlist_highquality', route: '/top/playlist/highquality', module: top_playlist_highquality },
  { identifier: 'top_playlist', route: '/top/playlist', module: top_playlist },
  { identifier: 'playlist_detail', route: '/playlist/detail', module: playlist_detail },
  { identifier: 'playlist_track_all', route: '/playlist/track/all', module: playlist_track_all },
  { identifier: 'comment_playlist', route: '/comment/playlist', module: comment_playlist },
  { identifier: 'search_hot', route: '/search/hot', module: search_hot },
  { identifier: 'search_default', route: '/search/default', module: search_default },
  { identifier: 'search', route: '/search', module: search },
  { identifier: 'song_url', route: '/song/url', module: song_url },
  { identifier: 'lyric', route: '/lyric', module: lyric },
  { identifier: 'user_detail', route: '/user/detail', module: user_detail },
  { identifier: 'user_playlist', route: '/user/playlist', module: user_playlist },
  { identifier: 'mv_all', route: '/mv/all', module: mv_all },
]
