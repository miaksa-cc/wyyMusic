import { request } from './request'

// 首页轮播图（接口文档指定 /homepage/block/page，/banner 作为兼容兜底）
export const getHomepageBlocks = () => request('/homepage/block/page')
export const getBanner = (type = 0) => request('/banner', { type })

// 推荐歌单
export const getPersonalized = (limit = 10) => request('/personalized', { limit })

// 最新音乐（推荐新歌）
export const getNewSongs = (limit = 20, offset = 0) =>
  request('/personalized/newsong', { limit, offset })

// 新碟上架 / 最新专辑
export const getNewAlbums = (limit = 30, offset = 0) =>
  request('/album/newest', { limit, offset })

// 新歌速递（areaId: 0 全部, 7 华语, 96 欧美, 8 日本, 16 韩国）
export const getTopSongs = (type = 0) => request('/top/song', { type })

// 推荐歌单分类（精品歌单页）
export const getPlaylistCatlist = () => request('/playlist/catlist')

// 精品歌单（带分类、分页）
export const getHighQualityPlaylists = (params = {}) =>
  request('/top/playlist/highquality', params)

// 分类歌单（每页 50 条，配合 ElementPlus 分页）
export const getTopPlaylists = (params = {}) =>
  request('/top/playlist', params)

// 歌单详情 / 歌单全部曲目
export const getPlaylistDetail = (id) => request('/playlist/detail', { id })
export const getPlaylistAllTracks = (id) => request('/playlist/track/all', { id })

// 歌单评论
export const getPlaylistComment = (id, limit = 20, offset = 0) =>
  request('/comment/playlist', { id, limit, offset })

// 热搜榜 / 默认搜索词
export const getHotSearch = () => request('/search/hot')
export const getSearchDefault = () => request('/search/default')

// 搜索（type: 1 单曲, 10 专辑, 100 歌手, 1000 歌单, 1004 MV）
export const search = (keywords, type = 1, limit = 30, offset = 0) =>
  request('/search', { keywords, type, limit, offset })

// 歌曲播放地址 / 歌词
export const getSongUrl = (id) => request('/song/url', { id })
export const getLyric = (id) => request('/lyric', { id })

// 根据 uid 获取用户信息（优先按接口文档 POST，失败时降级 GET）与用户创建的歌单
export async function getUserDetail(uid) {
  const res = await request('/user/detail', { uid }, { method: 'POST' })
  if (res?.code === 200 && res.profile) return res
  return request('/user/detail', { uid })
}
export const getUserPlaylist = (uid) => request('/user/playlist', { uid })

// 最新 MV
export const getMvAll = (params = {}) => request('/mv/all', params)
