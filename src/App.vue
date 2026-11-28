<script setup lang="ts">
/**
 * 第 3 节：响应式基础
 * 官方文档：https://cn.vuejs.org/guide/essentials/reactivity-fundamentals.html
 *
 * ref：适合基本类型（数字、字符串等），脚本中读写要加 .value，模板中会自动解包。
 * reactive：适合对象，直接读写属性即可。
 */
import { computed, reactive, ref, useTemplateRef, watch, watchEffect } from 'vue'

const assignment = '个人主页'
const today = new Date().toLocaleDateString('zh-CN')
const repoUrl = 'https://github.com/vuejs/core'
const tip = '提交前请确认<strong>项目地址可以公开访问</strong>。'

/** 课程信息：对象适合用 reactive */
const course = reactive({
  name: 'Web 前端开发',
  total: 40,
})

/** 一条提交记录的 TypeScript 类型，字段和页面上的信息一一对应 */
interface Homework {
  id: number
  studentId: string
  name: string
  url: string
  note: string
}

/** 提交记录列表：现在由下面的表单真实添加 */
const records = ref<Homework[]>([])

let nextId = 1

/** 已提交人数由列表长度计算，数据和界面始终一致 */
const submitted = computed(() => records.value.length)

/**
 * 计算属性：依赖 submitted 自动更新。
 * computed 有缓存，依赖不变时重复读取不会重新计算。
 */
const remaining = computed(() => course.total - submitted.value)
const rate = computed(() => Math.round((submitted.value / course.total) * 100))

/**
 * 第 8 节：事件处理
 * 官方文档：https://cn.vuejs.org/guide/essentials/event-handling.html
 *
 * v-on（简写 @）用来监听事件。
 * 写法一：@click="clearRecords"，绑定方法，事件对象会自动传入。
 * 写法二：@click="removeRecord(record.id)"，内联调用，可以自己传参数。
 */
function removeRecord(id: number) {
  // filter 返回新数组，再赋值回去，界面会自动更新
  records.value = records.value.filter((record) => record.id !== id)
}

/** 清空全部记录，先弹窗确认 */
function clearRecords() {
  if (records.value.length === 0) return
  if (confirm('确定清空全部记录吗？')) {
    records.value = []
  }
}

/**
 * 第 9 节：表单输入绑定
 * 官方文档：https://cn.vuejs.org/guide/essentials/forms.html
 *
 * v-model 是 :value + @input 的语法糖；.trim 会自动去掉首尾空格。
 */
const form = reactive({
  studentId: '',
  name: '',
  url: '',
  note: '',
})

/**
 * 第 11 节：模板引用
 * 官方文档：https://cn.vuejs.org/guide/essentials/template-refs.html
 *
 * 通过 ref 拿到真实的 DOM 元素；组件挂载完成后才有值。
 */
const studentIdInput = useTemplateRef<HTMLInputElement>('studentIdInput')

/** 提交表单：把输入内容加入列表，然后清空表单 */
function submitForm() {
  records.value.push({
    id: nextId++,
    studentId: form.studentId,
    name: form.name,
    url: form.url,
    note: form.note,
  })

  // 提交后清空表单，方便继续录入
  form.studentId = ''
  form.name = ''
  form.url = ''
  form.note = ''

  // 操作真实 DOM：把焦点移回学号输入框
  studentIdInput.value?.focus()
}

/**
 * 第 10 节：侦听器
 * 官方文档：https://cn.vuejs.org/guide/essentials/watchers.html
 *
 * watch：明确指定要监听的数据，变化时执行回调。
 * watchEffect：自动收集回调里用到的响应式数据。
 */
const STORAGE_KEY = 'homework-board'

/** 列表一变就保存到 localStorage；deep 让数组内部的增删也能被监听到 */
watch(
  records,
  () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.value))
  },
  { deep: true },
)
// 如果需要在初始化时立即执行一次，可以加 { immediate: true }

/** 标签页标题实时显示提交数量 */
watchEffect(() => {
  document.title = `已提交 ${records.value.length} 份 · 作业提交板`
})
</script>

<template>
  <header class="page-header">
    <h1>班级作业提交板</h1>
    <p>{{ course.name }} · {{ assignment }}</p>
    <p>今天是 {{ today }}</p>
  </header>

  <section class="card">
    <p v-html="tip"></p>
    <a :href="repoUrl" target="_blank" rel="noopener">参考：Vue 官方仓库</a>
  </section>

  <section class="card">
    <h2>提交进度</h2>
    <!-- 模板中 ref 会自动解包，所以写 submitted，而不是 submitted.value -->
    <p>已提交 {{ submitted }} 人，共 {{ course.total }} 人</p>
    <p>未提交 {{ remaining }} 人，完成率 {{ rate }}%</p>

    <!-- :class 对象语法：值为 true 的类名才会加上；:style 对象语法：属性名用驼峰写法 -->
    <div class="progress">
      <div
        class="bar"
        :class="{ done: rate === 100, doing: rate > 0 && rate < 100 }"
        :style="{ width: rate + '%' }"
      ></div>
    </div>

    <!-- v-if / v-else-if / v-else 根据条件决定是否渲染元素 -->
    <p v-if="submitted === 0">还没有人提交，快来抢占第一。</p>
    <p v-else-if="rate === 100">全员提交完成，辛苦了！</p>
    <p v-else>还有 {{ remaining }} 位同学未提交。</p>

    <!-- v-show 只是切换 display，元素始终留在 DOM 中 -->
    <p v-show="submitted > 0" class="hint">已经有人提交了，继续保持。</p>
  </section>

  <section class="card">
    <h2>提交作业</h2>
    <!-- .prevent 阻止表单默认提交（刷新页面），改由 submitForm 处理 -->
    <form class="form" @submit.prevent="submitForm">
      <input
        ref="studentIdInput"
        v-model.trim="form.studentId"
        placeholder="学号（必填）"
        required
      />
      <input v-model.trim="form.name" placeholder="姓名（必填）" required />
      <input v-model.trim="form.url" placeholder="项目地址（必填）" required />
      <input v-model="form.note" placeholder="备注（选填）" />
      <button type="submit">提交作业</button>
    </form>
  </section>

  <section class="card">
    <div class="list-head">
      <h2>提交记录</h2>
      <button type="button" class="ghost" @click="clearRecords">清空</button>
    </div>
    <!-- v-for 遍历数组；:key 使用每条记录唯一的 id -->
    <ul v-if="records.length" class="records">
      <li v-for="record in records" :key="record.id">
        <div class="record-main">
          <strong>{{ record.studentId }} {{ record.name }}</strong>
          <a :href="record.url" target="_blank" rel="noopener">{{ record.url }}</a>
          <span v-if="record.note" class="note">{{ record.note }}</span>
        </div>
        <!-- 删除需要知道是哪一条，所以把 id 传给方法 -->
        <button type="button" class="delete" @click="removeRecord(record.id)">删除</button>
      </li>
    </ul>
    <p v-else>暂无提交记录。</p>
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

h2 {
  margin: 0 0 0.75rem;
  font-size: 1.1rem;
}

.card {
  padding: 1rem 1.25rem;
  border: 1px solid #e3e6ea;
  border-radius: 10px;
  background: #fff;
}

.card + .card {
  margin-top: 1rem;
}

.card p {
  margin: 0 0 0.5rem;
}

a {
  color: #2f9e7f;
}

.progress {
  height: 10px;
  margin: 0.75rem 0;
  border-radius: 999px;
  background: #e8ebef;
  overflow: hidden;
}

.bar {
  height: 100%;
  background: #9aa4b2;
  transition: width 0.3s ease;
}

.bar.doing {
  background: #42b883;
}

.bar.done {
  background: #2f9e7f;
}

.hint {
  color: #2f9e7f;
}

.form {
  display: grid;
  gap: 0.6rem;
}

.form input {
  padding: 0.55rem 0.7rem;
  border: 1px solid #d5d9e0;
  border-radius: 6px;
}

.form input:focus {
  border-color: #42b883;
  outline: none;
}

.form button {
  justify-self: start;
}

.records {
  margin: 0;
  padding: 0;
  list-style: none;
}

.records li {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid #eceef2;
}

.record-main {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.list-head h2 {
  margin-bottom: 0;
}

.records li:last-child {
  border-bottom: none;
}

.records a {
  font-size: 0.9rem;
  word-break: break-all;
}

.note {
  color: #889;
  font-size: 0.85rem;
}

button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  background: #42b883;
  color: #fff;
  cursor: pointer;
}

button:hover {
  background: #369b6f;
}

button.ghost {
  padding: 0.25rem 0.6rem;
  border: 1px solid #d5d9e0;
  background: transparent;
  color: #667;
  font-size: 0.85rem;
}

button.ghost:hover {
  background: #f2f4f7;
}

button.delete {
  padding: 0.25rem 0.6rem;
  border: 1px solid #e7b8b4;
  background: transparent;
  color: #c0392b;
  font-size: 0.85rem;
}

button.delete:hover {
  background: #fdecea;
}
</style>
