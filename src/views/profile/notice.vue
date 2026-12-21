<template>
  <div class="page-container">
    <SearchForm ref="searchFormRef" :model="params" @search="handleQuery" @reset="handleResetQuery">
      <el-form-item label="通知标题" prop="title">
        <el-input v-model="params.title" placeholder="关键字" clearable />
      </el-form-item>
    </SearchForm>

    <el-card class="page-content" shadow="never">
      <div class="page-table-wrapper">
        <el-table
          v-loading="loading"
          :data="list"
          class="page-table"
          height="100%"
          highlight-current-row
        >
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column label="通知标题" prop="title" min-width="200" />
          <el-table-column align="center" label="通知类型" width="150">
            <template #default="scope">
              <DictTag v-model="scope.row.type" code="notice_type" />
            </template>
          </el-table-column>
          <el-table-column align="center" label="通知等级" width="100">
            <template #default="scope">
              <DictTag v-model="scope.row.level" code="notice_level" />
            </template>
          </el-table-column>
          <el-table-column
            key="releaseTime"
            align="center"
            label="发布时间"
            prop="publishTime"
            width="150"
          />
          <el-table-column align="center" label="发布人" prop="publisherName" width="150" />
          <el-table-column align="center" label="状态" width="100">
            <template #default="scope">
              <el-tag v-if="scope.row.isRead === NOTICE_READ" type="success">已读</el-tag>
              <el-tag v-else type="info">未读</el-tag>
            </template>
          </el-table-column>
          <el-table-column align="center" fixed="right" label="操作" width="80">
            <template #default="scope">
              <el-button type="primary" size="small" link @click="readNotice(scope.row.id)">
                查看
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <Pagination
        v-if="total > 0"
        v-model:current-page="params.pageNum"
        v-model:page-size="params.pageSize"
        :total="total"
        @change="fetchData"
      />
    </el-card>

    <NoticeDetailDialog v-model="dialogVisible" :detail="detail" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";

import SearchForm from "@/components/SearchForm/index.vue";
import NoticeAPI from "@/api/system/notice";
import type { NoticeItem, NoticeQuery } from "@/api/system/notice";
import { useNoticeDetail } from "@/composables/useNoticeDetail";
import { usePageTable } from "@/composables";

defineOptions({
  name: "MyNotice",
  inheritAttrs: false,
});

const NOTICE_READ = 1;

const searchFormRef = ref<InstanceType<typeof SearchForm>>();

const { loading, list, total, params, fetchData, handleQuery, handleResetQuery } = usePageTable<
  NoticeItem,
  NoticeQuery
>({
  initialParams: {
    pageNum: 1,
    pageSize: 10,
  },
  request: NoticeAPI.getMyNoticePage,
  onBeforeReset: () => searchFormRef.value?.resetFields(),
});

const { detail, dialogVisible, readNotice } = useNoticeDetail(fetchData);

onMounted(() => {
  void handleQuery();
});
</script>
