<script setup lang="ts">
/**
 * 第 3 节：响应式基础
 * 官方文档：https://cn.vuejs.org/guide/essentials/reactivity-fundamentals.html
 *
 * ref：适合基本类型（数字、字符串等），脚本中读写要加 .value，模板中会自动解包。
 * reactive：适合对象，直接读写属性即可。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch, watchEffect } from 'vue'

/**
 * 第 12 节：组件基础
 * 官方文档：https://cn.vuejs.org/guide/essentials/component-basics.html
 *
 * 把表单和单条记录拆成子组件：
 * - 父组件通过 props 把数据传给子组件
 * - 子组件通过 emit 把事件通知给父组件
 */
import HomeworkForm from './components/HomeworkForm.vue'
import HomeworkItem from './components/HomeworkItem.vue'
import type { Homework } from './types'

const assignment = '个人主页'
const today = new Date().toLocaleDateString('zh-CN')
const repoUrl = 'https://github.com/vuejs/core'
const tip = '提交前请确认<strong>项目地址可以公开访问</strong>。'

/** 课程信息：对象适合用 reactive */
const course = reactive({
  name: 'Web 前端开发',
  total: 40,
})

/** 提交记录列表：由子组件 HomeworkForm 提交后添加 */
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

/** 子组件 HomeworkForm 触发 submit 时执行 */
function addHomework(item: Omit<Homework, 'id'>) {
  records.value.push({ id: nextId++, ...item })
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

/**
 * 第 13 节：生命周期
 * 官方文档：https://cn.vuejs.org/guide/essentials/lifecycle.html
 *
 * onMounted：组件挂载到页面后执行，这里用来读取上次保存的数据。
 * onBeforeUnmount：组件卸载前执行，这里再保存一次；真实项目里也常用于清理定时器、事件监听。
 */
onMounted(() => {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) return

  try {
    records.value = JSON.parse(saved) as Homework[]
    // 恢复数据后，让下一条新记录的 id 从最大值继续，避免重复
    nextId = records.value.reduce((max, record) => Math.max(max, record.id), 0) + 1
  } catch {
    // 数据损坏时忽略，保持空列表
  }
})

onBeforeUnmount(() => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records.value))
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
    <!-- 子组件通过 @submit 把表单数据交给父组件 -->
    <HomeworkForm @submit="addHomework" />
  </section>

  <section class="card">
    <div class="list-head">
      <h2>提交记录</h2>
      <button type="button" class="ghost" @click="clearRecords">清空</button>
    </div>
    <!-- 子组件通过 props 接收记录，通过 @remove 通知父组件删除 -->
    <!-- v-for 遍历数组；:key 使用每条记录唯一的 id -->
    <ul v-if="records.length" class="records">
      <HomeworkItem
        v-for="record in records"
        :key="record.id"
        :record="record"
        @remove="removeRecord"
      />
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

.records {
  margin: 0;
  padding: 0;
  list-style: none;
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
</style>
