<script setup lang="ts">
import type { Partner } from './demo-data'

const props = defineProps<{ partner: Partner; saved: boolean; shared: number }>()
defineEmits<{ details: []; toggleSaved: [] }>()
const avatar = `${import.meta.env.BASE_URL}images/${props.partner.avatar}`
</script>

<template>
  <article class="partner-card">
    <div class="partner-top">
      <div class="partner-avatar">
        <img :src="avatar" alt="" width="52" height="52" />
        <span v-if="partner.available" class="availability-dot" role="img" aria-label="正在找搭子"></span>
      </div>
      <div class="partner-identity">
        <h3>{{ partner.name }}</h3>
        <p>{{ partner.background }}</p>
      </div>
      <button class="icon-button save-button" :class="{ 'is-saved': saved }" type="button"
        :aria-label="`收藏${partner.name}`" :aria-pressed="saved" @click="$emit('toggleSaved')">
        <van-icon :name="saved ? 'like' : 'like-o'" aria-hidden="true" />
      </button>
    </div>
    <p class="partner-bio">{{ partner.bio }}</p>
    <ul class="tag-list" aria-label="兴趣标签">
      <li v-for="tag in partner.tags" :key="tag">{{ tag }}</li>
    </ul>
    <div class="partner-footer">
      <span class="partner-match">
        <van-icon v-if="shared" name="fire-o" aria-hidden="true" />
        {{ shared ? `${shared} 个共同标签` : (partner.available ? '正在找搭子' : '') }}
      </span>
      <button class="text-button" type="button" :aria-label="`查看${partner.name}的资料`" @click="$emit('details')">
        查看资料 <van-icon name="arrow" aria-hidden="true" />
      </button>
    </div>
  </article>
</template>
