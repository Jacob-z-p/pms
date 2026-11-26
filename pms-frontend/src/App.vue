<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import PartnerCard from './PartnerCard.vue'
import { interests, partners, sampleTeams, type Partner, type Team } from './demo-data'

const navigation = [
  { id: 'discover', title: '发现', icon: 'home-o' },
  { id: 'teams', title: '队伍', icon: 'friends-o' },
  { id: 'profile', title: '我的', icon: 'user-o' },
] as const
type Page = 'discover' | 'search' | 'teams' | 'profile'
type Panel = { kind: 'partner'; partner: Partner } | { kind: 'team'; team: Team } | { kind: 'create' }

const pageTitles: Record<Page, string> = { discover: '发现伙伴', search: '搜索伙伴', teams: '队伍广场', profile: '我的主页' }
const storageKey = 'tongpin-demo-v1'
const defaultState = { tags: interests.slice(0, 3), saved: [] as string[], joined: [] as string[], teams: [] as Team[] }

function readState(): typeof defaultState {
  try {
    const raw = localStorage.getItem(storageKey)
    return raw ? { ...defaultState, ...JSON.parse(raw) } : defaultState
  } catch {
    return defaultState
  }
}

function getPage(): Page {
  const hash = location.hash.slice(1)
  return hash === 'search' || hash === 'teams' || hash === 'profile' ? hash : 'discover'
}

const page = ref<Page>(getPage())
const state = ref(readState())
const searchInput = ref<HTMLInputElement>()
const pageTitle = ref<HTMLElement>()
const dialog = ref<HTMLDialogElement>()
const panel = ref<Panel | null>(null)
const query = ref('')
const selectedTags = ref<string[]>([])
const teamQuery = ref('')
const teamView = ref<'all' | 'joined'>('all')
const rotation = ref(0)
const draftTags = ref([...state.value.tags])
const announcement = ref('')
const createForm = ref({ name: '', tag: interests[0] ?? '', intro: '', place: '', capacity: 6 })

const base = import.meta.env.BASE_URL
const asset = (name: string) => `${base}images/${name}`
const featuredTags = interests.slice(0, 6)
const tagIcons = ['notes-o', 'records-o', 'chat-o', 'points', 'photo-o', 'fire-o']

watch(state, (value) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(value))
  } catch {
    // Keep the demo usable when browser storage is unavailable.
  }
}, { deep: true })

watch(announcement, (message, _, onCleanup) => {
  if (!message) return
  const timeout = window.setTimeout(() => { announcement.value = '' }, 3000)
  onCleanup(() => window.clearTimeout(timeout))
})

function syncPage() {
  const nextPage = getPage()
  if (page.value === nextPage) return
  page.value = nextPage
  if (nextPage === 'profile') draftTags.value = [...state.value.tags]
  window.scrollTo(0, 0)
  void nextTick(() => (nextPage === 'search' ? searchInput.value : pageTitle.value)?.focus())
}

function openSearch(tag?: string) {
  query.value = ''
  selectedTags.value = tag ? [tag] : []
  if (page.value === 'search') searchInput.value?.focus()
  else location.hash = 'search'
}

onMounted(() => window.addEventListener('hashchange', syncPage))
onUnmounted(() => window.removeEventListener('hashchange', syncPage))

const sharedTags = (partner: Partner) => partner.tags.filter((tag) => state.value.tags.includes(tag))

const recommended = computed(() => {
  const ranked = [...partners].sort((a, b) => sharedTags(b).length - sharedTags(a).length)
  return [...ranked.slice(rotation.value), ...ranked.slice(0, rotation.value)].slice(0, 3)
})

const searchResults = computed(() => {
  const keyword = query.value.trim().toLocaleLowerCase()
  return partners.filter((partner) => {
    const searchable = [partner.name, partner.background, ...partner.tags].join(' ').toLocaleLowerCase()
    return searchable.includes(keyword) && selectedTags.value.every((tag) => partner.tags.includes(tag))
  })
})

const savedPartners = computed(() => partners.filter((partner) => state.value.saved.includes(partner.id)))
const isJoined = (team: Team) => state.value.joined.includes(team.id)
const memberCount = (team: Team) => team.members + Number(isJoined(team))
const allTeams = computed(() => [...state.value.teams, ...sampleTeams])
const visibleTeams = computed(() => {
  const keyword = teamQuery.value.trim().toLocaleLowerCase()
  return allTeams.value.filter((team) => {
    return (teamView.value === 'all' || isJoined(team)) &&
      [team.name, team.tag, team.intro, team.place].join(' ').toLocaleLowerCase().includes(keyword)
  })
})

function toggleTag(list: string[], tag: string) {
  return list.includes(tag) ? list.filter((item) => item !== tag) : [...list, tag]
}

function toggleSaved(partner: Partner) {
  state.value.saved = toggleTag(state.value.saved, partner.id)
  announcement.value = state.value.saved.includes(partner.id) ? `已收藏${partner.name}` : `已取消收藏${partner.name}`
}

function refreshRecommendations() {
  rotation.value = (rotation.value + 1) % partners.length
  announcement.value = '推荐伙伴已更新'
}

function saveTags() {
  state.value.tags = [...draftTags.value]
  rotation.value = 0
  announcement.value = '兴趣标签已保存'
}

async function openPanel(next: Panel) {
  panel.value = next
  await nextTick()
  dialog.value?.showModal()
}

function openTeamCreator() {
  createForm.value = { name: '', tag: interests[0] ?? '', intro: '', place: '', capacity: 6 }
  void openPanel({ kind: 'create' })
}

function toggleMembership(team: Team) {
  if (!isJoined(team) && memberCount(team) >= team.capacity) return
  state.value.joined = toggleTag(state.value.joined, team.id)
  announcement.value = isJoined(team) ? `已加入${team.name}` : `已退出${team.name}`
}

function createTeam() {
  const { name, tag, intro, place, capacity } = createForm.value
  if (!name.trim() || !intro.trim() || !place.trim() || !Number.isInteger(capacity) || capacity < 2 || capacity > 20) return
  const team = {
    id: `team-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: name.trim(), tag, intro: intro.trim(), place: place.trim(), members: 0, capacity,
  }
  state.value.teams = [team, ...state.value.teams]
  state.value.joined = [...state.value.joined, team.id]
  teamView.value = 'joined'
  teamQuery.value = ''
  dialog.value?.close()
  announcement.value = `已创建${team.name}`
}
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <a class="brand" href="#discover" aria-label="同频共学首页">
        <span class="brand-mark" aria-hidden="true"><i></i><i></i></span>
        <span class="brand-copy"><strong>同频共学</strong><small>校园伙伴匹配</small></span>
      </a>

      <nav class="main-nav" aria-label="主导航">
        <a v-for="item in navigation" :key="item.id" :href="`#${item.id}`" class="nav-link"
          :class="{ active: page === item.id || (item.id === 'discover' && page === 'search') }"
          :aria-current="page === item.id ? 'page' : undefined">
          <van-icon :name="item.icon" aria-hidden="true" />
          <span>{{ item.id === 'discover' ? '发现伙伴' : item.id === 'teams' ? '队伍广场' : '我的主页' }}</span>
        </a>
      </nav>

      <div class="sidebar-interests">
        <div class="sidebar-interests-icon"><van-icon name="label-o" aria-hidden="true" /></div>
        <div>
          <strong>我的兴趣标签</strong>
          <p>已选 {{ state.tags.length }} 个标签</p>
        </div>
        <a class="text-button" href="#profile">管理标签 <van-icon name="arrow" aria-hidden="true" /></a>
      </div>
    </aside>

    <div class="workspace">
      <header class="topbar">
        <div class="topbar-inner">
          <a class="mobile-brand" href="#discover" aria-label="同频共学首页">
            <span class="brand-mark" aria-hidden="true"><i></i><i></i></span>
            <strong>同频共学</strong>
          </a>
          <span class="topbar-title">{{ pageTitles[page] }}</span>
          <div class="header-actions">
            <button class="header-search" type="button" aria-label="搜索伙伴" @click="openSearch()">
              <van-icon name="search" aria-hidden="true" /><span>搜索伙伴</span>
            </button>
            <a class="account-link" href="#profile" aria-label="打开我的主页">我</a>
          </div>
        </div>
      </header>

      <main class="main-content">
        <template v-if="page === 'discover'">
          <section class="hero" aria-labelledby="discover-title">
            <div class="hero-content">
              <span class="hero-label"><van-icon name="star-o" aria-hidden="true" /> 从共同的兴趣开始</span>
              <h1 id="discover-title" ref="pageTitle" tabindex="-1">找到你的<br /><em>同频伙伴。</em></h1>
              <p>一起刷题、自习、做项目。用兴趣标签，遇见想一起行动的人。</p>
              <button class="button button-primary" type="button" @click="openSearch()">
                <van-icon name="search" aria-hidden="true" /> 按标签找伙伴
              </button>
            </div>
            <img class="hero-art" :src="asset('study-together.webp')" alt="" fetchpriority="high" />
          </section>

          <section class="popular" aria-labelledby="popular-title">
            <h2 id="popular-title"><van-icon name="fire-o" aria-hidden="true" /> 热门标签</h2>
            <div class="popular-tags">
              <button v-for="(tag, index) in featuredTags" :key="tag" class="chip popular-chip"
                type="button" @click="openSearch(tag)">
                <van-icon :name="tagIcons[index]" aria-hidden="true" /> {{ tag }}
              </button>
            </div>
          </section>

          <section class="recommendations" aria-labelledby="recommendations-title">
            <div class="section-heading">
              <div>
                <h2 id="recommendations-title">为你推荐</h2>
                <p>根据你的兴趣标签，发现可能合拍的伙伴。</p>
              </div>
              <button class="button button-secondary refresh-button" type="button" @click="refreshRecommendations">
                <van-icon name="replay" aria-hidden="true" /> 换一批
              </button>
            </div>
            <div class="card-grid">
              <PartnerCard v-for="partner in recommended" :key="partner.id" :partner="partner"
                :saved="state.saved.includes(partner.id)" :shared="sharedTags(partner).length"
                @details="openPanel({ kind: 'partner', partner })" @toggle-saved="toggleSaved(partner)" />
            </div>
          </section>
        </template>

        <template v-else-if="page === 'search'">
          <a class="back-link" href="#discover"><van-icon name="arrow-left" aria-hidden="true" /> 返回发现</a>
          <div class="page-heading">
            <h1 ref="pageTitle" tabindex="-1">搜索伙伴</h1>
            <p>按姓名、专业或兴趣搜索。选择多个标签时，结果需包含全部所选标签。</p>
          </div>
          <section class="surface filters" aria-label="伙伴搜索条件">
            <label class="search-field">
              <van-icon name="search" aria-hidden="true" />
              <input ref="searchInput" v-model="query" type="search" placeholder="例如：前端开发" aria-label="搜索姓名、专业或兴趣" />
            </label>
            <div class="chip-list" aria-label="按兴趣筛选">
              <button v-for="tag in interests" :key="tag" class="chip" type="button"
                :aria-pressed="selectedTags.includes(tag)" @click="selectedTags = toggleTag(selectedTags, tag)">{{ tag }}</button>
            </div>
          </section>
          <div class="section-heading results-heading">
            <h2 aria-live="polite">找到 {{ searchResults.length }} 位伙伴</h2>
            <button v-if="query || selectedTags.length" class="text-button" type="button" @click="openSearch()">清空筛选</button>
          </div>
          <div v-if="searchResults.length" class="card-grid">
            <PartnerCard v-for="partner in searchResults" :key="partner.id" :partner="partner"
              :saved="state.saved.includes(partner.id)" :shared="sharedTags(partner).length"
              @details="openPanel({ kind: 'partner', partner })" @toggle-saved="toggleSaved(partner)" />
          </div>
          <div v-else class="empty-state">
            <van-icon name="search" aria-hidden="true" /><h3>没有找到符合条件的伙伴</h3><p>换一个关键词，或减少所选标签。</p>
          </div>
        </template>

        <template v-else-if="page === 'teams'">
          <div class="page-heading page-heading-action">
            <div><h1 ref="pageTitle" tabindex="-1">队伍广场</h1><p>找一个小队，把想做的事一起做起来。</p></div>
            <button class="button button-primary" type="button" @click="openTeamCreator">
              <van-icon name="plus" aria-hidden="true" /> 创建队伍
            </button>
          </div>
          <div class="team-toolbar">
            <div class="segmented" aria-label="队伍范围">
              <button type="button" :aria-pressed="teamView === 'all'" @click="teamView = 'all'">全部队伍</button>
              <button type="button" :aria-pressed="teamView === 'joined'" @click="teamView = 'joined'">我的队伍</button>
            </div>
            <label class="search-field">
              <van-icon name="search" aria-hidden="true" />
              <input v-model="teamQuery" type="search" placeholder="搜索队伍或标签" aria-label="搜索队伍或标签" />
            </label>
          </div>
          <div v-if="visibleTeams.length" class="card-grid">
            <article v-for="team in visibleTeams" :key="team.id" class="partner-card team-card">
              <div class="team-card-top">
                <span class="team-icon"><van-icon name="friends-o" aria-hidden="true" /></span>
                <span class="team-tag">{{ team.tag }}</span>
              </div>
              <h2>{{ team.name }}</h2>
              <p class="partner-bio">{{ team.intro }}</p>
              <div class="team-meta">
                <span><van-icon name="location-o" aria-hidden="true" /> {{ team.place }}</span>
                <span><van-icon name="friends-o" aria-hidden="true" /> {{ memberCount(team) }} / {{ team.capacity }} 人</span>
              </div>
              <div class="partner-footer">
                <span class="partner-match">{{ isJoined(team) ? '已加入' : memberCount(team) >= team.capacity ? '已满员' : '招募中' }}</span>
                <button class="text-button" type="button" :aria-label="`查看${team.name}`" @click="openPanel({ kind: 'team', team })">
                  查看队伍 <van-icon name="arrow" aria-hidden="true" />
                </button>
              </div>
            </article>
          </div>
          <div v-else class="empty-state">
            <van-icon name="friends-o" aria-hidden="true" /><h2>{{ teamQuery ? '没有找到符合条件的队伍' : '你还没有加入队伍' }}</h2>
            <p>{{ teamQuery ? '试试其他关键词。' : '去队伍广场看看，或创建自己的队伍。' }}</p>
            <button v-if="!teamQuery" class="button button-secondary" type="button" @click="teamView = 'all'">浏览队伍</button>
          </div>
        </template>

        <template v-else>
          <div class="page-heading">
            <h1 ref="pageTitle" tabindex="-1">我的主页</h1><p>管理兴趣标签和收藏的伙伴。</p>
          </div>
          <section class="surface profile-interests" aria-labelledby="interests-title">
            <div class="section-heading">
              <div><h2 id="interests-title">兴趣标签</h2><p>选择你感兴趣的活动，推荐会根据共同标签更新。</p></div>
              <span class="selection-count">已选 {{ draftTags.length }} 个</span>
            </div>
            <div class="chip-list">
              <button v-for="tag in interests" :key="tag" class="chip" type="button" :aria-pressed="draftTags.includes(tag)"
                @click="draftTags = toggleTag(draftTags, tag)">
                <van-icon :name="draftTags.includes(tag) ? 'success' : 'plus'" aria-hidden="true" /> {{ tag }}
              </button>
            </div>
            <button class="button button-primary" type="button" @click="saveTags">保存标签</button>
          </section>
          <div class="section-heading results-heading"><h2>收藏的伙伴</h2><span class="selection-count">{{ savedPartners.length }} 位</span></div>
          <div v-if="savedPartners.length" class="card-grid">
            <PartnerCard v-for="partner in savedPartners" :key="partner.id" :partner="partner" :saved="true"
              :shared="sharedTags(partner).length" @details="openPanel({ kind: 'partner', partner })" @toggle-saved="toggleSaved(partner)" />
          </div>
          <div v-else class="empty-state">
            <van-icon name="like-o" aria-hidden="true" /><h3>还没有收藏伙伴</h3><p>点击伙伴卡片上的爱心，即可在这里找到对方。</p>
            <a class="button button-secondary" href="#discover">发现伙伴</a>
          </div>
        </template>
      </main>
    </div>

    <nav class="mobile-nav" aria-label="主导航">
      <a v-for="item in navigation" :key="item.id" :href="`#${item.id}`"
        :class="{ active: page === item.id || (item.id === 'discover' && page === 'search') }"
        :aria-current="page === item.id ? 'page' : undefined">
        <van-icon :name="item.icon" aria-hidden="true" /><span>{{ item.title }}</span>
      </a>
    </nav>

    <p class="sr-only" role="status">{{ announcement }}</p>
    <div v-if="announcement && !panel" class="save-confirmation" aria-hidden="true">{{ announcement }}</div>

    <dialog ref="dialog" class="detail-dialog" aria-labelledby="dialog-title" @close="panel = null">
      <div v-if="panel" class="dialog-body">
        <button type="button" class="icon-button dialog-close" aria-label="关闭" @click="dialog?.close()">
          <van-icon name="cross" aria-hidden="true" />
        </button>
        <template v-if="panel.kind === 'partner'">
          <div class="dialog-identity">
            <img :src="asset(panel.partner.avatar)" alt="" width="60" height="60" />
            <div><h2 id="dialog-title">{{ panel.partner.name }}</h2><p>{{ panel.partner.background }}</p></div>
          </div>
          <p class="dialog-description">{{ panel.partner.bio }}</p>
          <ul class="tag-list" aria-label="兴趣标签"><li v-for="tag in panel.partner.tags" :key="tag">{{ tag }}</li></ul>
          <div class="dialog-actions">
            <button class="button button-primary" type="button" @click="toggleSaved(panel.partner)">
              <van-icon :name="state.saved.includes(panel.partner.id) ? 'like' : 'like-o'" aria-hidden="true" />
              {{ state.saved.includes(panel.partner.id) ? '取消收藏' : '收藏伙伴' }}
            </button>
          </div>
        </template>
        <template v-else-if="panel.kind === 'team'">
          <h2 id="dialog-title">{{ panel.team.name }}</h2>
          <p class="dialog-description">{{ panel.team.intro }}</p>
          <ul class="tag-list">
            <li>{{ panel.team.tag }}</li><li>{{ panel.team.place }}</li><li>{{ memberCount(panel.team) }} / {{ panel.team.capacity }} 人</li>
          </ul>
          <div class="dialog-actions">
            <button class="button" :class="isJoined(panel.team) ? 'button-secondary' : 'button-primary'" type="button"
              :disabled="!isJoined(panel.team) && memberCount(panel.team) >= panel.team.capacity" @click="toggleMembership(panel.team)">
              {{ isJoined(panel.team) ? '退出队伍' : memberCount(panel.team) >= panel.team.capacity ? '队伍已满' : '加入队伍' }}
            </button>
          </div>
        </template>
        <template v-else>
          <h2 id="dialog-title">创建队伍</h2>
          <form class="create-form" @submit.prevent="createTeam">
            <label>队伍名称<input v-model.trim="createForm.name" required maxlength="24" placeholder="例如：周末算法练习小队" /></label>
            <label>兴趣标签<select v-model="createForm.tag"><option v-for="tag in interests" :key="tag">{{ tag }}</option></select></label>
            <div class="form-row">
              <label>活动地点<input v-model.trim="createForm.place" required maxlength="16" placeholder="例如：线上" /></label>
              <label>人数上限<input v-model.number="createForm.capacity" type="number" required min="2" max="20" /></label>
            </div>
            <label>队伍简介<textarea v-model.trim="createForm.intro" required maxlength="100" rows="3" placeholder="介绍想一起完成的事" /></label>
            <div class="dialog-actions"><button class="button button-primary" type="submit">创建队伍</button></div>
          </form>
        </template>
      </div>
    </dialog>
  </div>
</template>
