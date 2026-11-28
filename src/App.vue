<script setup lang="ts">
/**
 * 第 2 节：模板语法
 * 官方文档：https://cn.vuejs.org/guide/essentials/template-syntax.html
 *
 * {{ }} 插值里可以写 JS 表达式；v-bind（简写为 :）用于绑定 HTML 属性。
 */
const courseName = 'Web 前端开发'
const assignment = '个人主页'
const today = new Date().toLocaleDateString('zh-CN')
const repoUrl = 'https://github.com/vuejs/core'
const tip = '提交前请确认<strong>项目地址可以公开访问</strong>。'
</script>

<template>
  <header class="page-header">
    <h1>班级作业提交板</h1>
    <p>{{ courseName }} · {{ assignment }}</p>
    <p>今天是 {{ today }}</p>
  </header>

  <section class="card">
    <!-- v-html 会把字符串当 HTML 解析。这里的内容是写死的；不要对用户输入使用 v-html。 -->
    <p v-html="tip"></p>
    <!-- :href 是 v-bind:href 的简写 -->
    <a :href="repoUrl" target="_blank" rel="noopener">参考：Vue 官方仓库</a>
  </section>
</template>

<style scoped>
.page-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

h1 {
  margin: 0 0 0.25rem;
  font-size: 1.75rem;
}

p {
  margin: 0;
  color: #667;
}

.card {
  padding: 1rem 1.25rem;
  border: 1px solid #e3e6ea;
  border-radius: 10px;
  background: #fff;
}

.card p {
  margin: 0 0 0.5rem;
}

a {
  color: #2f9e7f;
}
</style>
