<script setup lang="ts">
/**
 * 第 12 节：组件基础
 * 官方文档：https://cn.vuejs.org/guide/essentials/component-basics.html
 *
 * 表单组件：自己管理输入内容，提交时通过 emit 把数据交给父组件。
 */
import { reactive, useTemplateRef } from 'vue'
import type { Homework } from '../types'

// 定义组件可以触发的事件，父组件用 @submit 监听
const emit = defineEmits<{
  submit: [item: Omit<Homework, 'id'>]
}>()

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

/** 提交表单：通知父组件，然后清空输入并聚焦 */
function submitForm() {
  emit('submit', {
    studentId: form.studentId,
    name: form.name,
    url: form.url,
    note: form.note,
  })

  form.studentId = ''
  form.name = ''
  form.url = ''
  form.note = ''
  studentIdInput.value?.focus()
}
</script>

<template>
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
</template>

<style scoped>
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

button {
  justify-self: start;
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
</style>
