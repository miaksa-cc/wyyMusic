import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
    { path: '/playlist', name: 'playlists', component: () => import('@/views/PlaylistListView.vue') },
    { path: '/playlist/:id', name: 'playlist-detail', component: () => import('@/views/PlaylistDetailView.vue') },
    { path: '/newsong', name: 'newsong', component: () => import('@/views/NewSongView.vue') },
    { path: '/search', name: 'search', component: () => import('@/views/SearchView.vue') },
    { path: '/mv', name: 'mv', component: () => import('@/views/MvView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router
