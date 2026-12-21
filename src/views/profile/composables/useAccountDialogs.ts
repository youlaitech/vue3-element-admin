import { onBeforeUnmount, reactive, ref } from "vue";
import UserAPI from "@/api/system/user";
import type {
  UserProfileDetail,
  PasswordChangeForm,
  MobileUpdateForm,
  EmailUpdateForm,
  UserProfileForm,
} from "@/api/system/user";
import { useUserStore } from "@/stores";

/**
 * 个人中心弹窗表单：资料/密码/手机/邮箱四类编辑的状态、校验与提交
 *
 * userProfile 由调用方传入（共享同一 ref），提交成功后回调 loadUserProfile 刷新数据
 */

export enum DialogType {
  ACCOUNT = "account",
  PASSWORD = "password",
  MOBILE = "mobile",
  EMAIL = "email",
}

export function useAccountDialogs(
  userProfile: Ref<UserProfileDetail>,
  loadUserProfile: () => Promise<void>,
) {
  const userStore = useUserStore();

  const dialogState = reactive({
    visible: false,
    title: "",
    type: DialogType.ACCOUNT as DialogType,
  });

  const userProfileFormRef = ref();
  const passwordChangeFormRef = ref();
  const mobileBindingFormRef = ref();
  const emailBindingFormRef = ref();

  const userProfileForm = reactive<UserProfileForm>({});
  const passwordChangeForm = reactive<PasswordChangeForm>({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const mobileUpdateForm = reactive<MobileUpdateForm>({ mobile: "", code: "", password: "" });
  const emailUpdateForm = reactive<EmailUpdateForm>({ email: "", code: "", password: "" });

  const mobileCountdown = ref(0);
  const mobileTimer = ref();
  const emailCountdown = ref(0);
  const emailTimer = ref();

  /**
   * 打开账号/手机/邮箱修改弹窗
   */
  const handleOpenDialog = (type: DialogType) => {
    dialogState.type = type;
    dialogState.visible = true;
    switch (type) {
      case DialogType.ACCOUNT:
        dialogState.title = "编辑资料";
        userProfileForm.nickname = userProfile.value.nickname;
        userProfileForm.avatar = userProfile.value.avatar;
        userProfileForm.gender = userProfile.value.gender;
        break;
      case DialogType.PASSWORD:
        dialogState.title = "修改密码";
        break;
      case DialogType.MOBILE:
        dialogState.title = userProfile.value.mobile ? "更换手机号" : "绑定手机号";
        mobileUpdateForm.mobile = "";
        mobileUpdateForm.code = "";
        mobileUpdateForm.password = "";
        break;
      case DialogType.EMAIL:
        dialogState.title = userProfile.value.email ? "更换邮箱" : "绑定邮箱";
        emailUpdateForm.email = "";
        emailUpdateForm.code = "";
        emailUpdateForm.password = "";
        break;
    }
  };

  /**
   * 解绑手机号
   */
  async function handleUnbindMobile() {
    if (!userProfile.value.mobile) return;
    try {
      const result = await ElMessageBox.prompt("请输入当前密码以解绑手机号", "解绑手机号", {
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputType: "password",
        inputPlaceholder: "当前密码",
        inputValidator: (val) => !!val || "请输入当前密码",
      });
      const { value } = result;
      await UserAPI.unbindMobile({ password: value });
      ElMessage.success("手机号解绑成功");
      await loadUserProfile();
    } catch {
      // ignore
    }
  }

  /**
   * 解绑邮箱
   */
  async function handleUnbindEmail() {
    if (!userProfile.value.email) return;
    try {
      const result = await ElMessageBox.prompt("请输入当前密码以解绑邮箱", "解绑邮箱", {
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputType: "password",
        inputPlaceholder: "当前密码",
        inputValidator: (val) => !!val || "请输入当前密码",
      });
      const { value } = result;
      await UserAPI.unbindEmail({ password: value });
      ElMessage.success("邮箱解绑成功");
      await loadUserProfile();
    } catch {
      // ignore
    }
  }

  /**
   * 发送手机验证码
   */
  function handleSendMobileCode() {
    if (!mobileUpdateForm.mobile) {
      ElMessage.error("请输入手机号");
      return;
    }
    const reg = /^1[3-9]\d{9}$/;
    if (!reg.test(mobileUpdateForm.mobile)) {
      ElMessage.error("手机号格式不正确");
      return;
    }
    void UserAPI.sendMobileCode(mobileUpdateForm.mobile).then(() => {
      ElMessage.success("验证码发送成功");
      mobileCountdown.value = 60;
      mobileTimer.value = setInterval(() => {
        if (mobileCountdown.value > 0) {
          mobileCountdown.value -= 1;
        } else {
          clearInterval(mobileTimer.value!);
        }
      }, 1000);
    });
  }

  /**
   * 发送邮箱验证码
   */
  function handleSendEmailCode() {
    if (!emailUpdateForm.email) {
      ElMessage.error("请输入邮箱");
      return;
    }
    const reg = /\w[-\w.+]*@([A-Za-z0-9][-A-Za-z0-9]+\.)+[A-Za-z]{2,14}/;
    if (!reg.test(emailUpdateForm.email)) {
      ElMessage.error("邮箱格式不正确");
      return;
    }

    void UserAPI.sendEmailCode(emailUpdateForm.email).then(() => {
      ElMessage.success("验证码发送成功");
      emailCountdown.value = 60;
      emailTimer.value = setInterval(() => {
        if (emailCountdown.value > 0) {
          emailCountdown.value -= 1;
        } else {
          clearInterval(emailTimer.value!);
        }
      }, 1000);
    });
  }

  const isSaving = ref(false);

  /**
   * 提交弹窗表单
   */
  const handleSubmit = async () => {
    if (isSaving.value) return;

    isSaving.value = true;
    try {
      if (dialogState.type === DialogType.ACCOUNT) {
        const valid = await userProfileFormRef.value?.validate();
        if (!valid) return;

        await UserAPI.updateProfile(userProfileForm);
        ElMessage.success("账号资料修改成功");
        dialogState.visible = false;
        if (userProfileForm.nickname) {
          userStore.userInfo.nickname = userProfileForm.nickname;
        }
        await loadUserProfile();
      } else if (dialogState.type === DialogType.PASSWORD) {
        const valid = await passwordChangeFormRef.value?.validate();
        if (!valid) return;

        await UserAPI.changePassword(passwordChangeForm);
        dialogState.visible = false;
        await userStore.redirectToLogin();
      } else if (dialogState.type === DialogType.MOBILE) {
        const valid = await mobileBindingFormRef.value?.validate();
        if (!valid) return;

        await UserAPI.bindOrChangeMobile(mobileUpdateForm);
        ElMessage.success(userProfile.value.mobile ? "手机号更换成功" : "手机号绑定成功");
        dialogState.visible = false;
        await loadUserProfile();
      } else if (dialogState.type === DialogType.EMAIL) {
        const valid = await emailBindingFormRef.value?.validate();
        if (!valid) return;

        await UserAPI.bindOrChangeEmail(emailUpdateForm);
        ElMessage.success(userProfile.value.email ? "邮箱更换成功" : "邮箱绑定成功");
        dialogState.visible = false;
        await loadUserProfile();
      }
    } catch {
      // ignore
    } finally {
      isSaving.value = false;
    }
  };

  /**
   * 关闭弹窗并重置表单
   */
  const handleCancel = () => {
    dialogState.visible = false;
    if (dialogState.type === DialogType.ACCOUNT) {
      userProfileFormRef.value?.resetFields();
    } else if (dialogState.type === DialogType.PASSWORD) {
      passwordChangeFormRef.value?.resetFields();
    } else if (dialogState.type === DialogType.MOBILE) {
      mobileBindingFormRef.value?.resetFields();
    } else if (dialogState.type === DialogType.EMAIL) {
      emailBindingFormRef.value?.resetFields();
    }
  };

  /**
   * 清理验证码倒计时定时器
   */
  function clearTimers() {
    if (mobileTimer.value) clearInterval(mobileTimer.value);
    if (emailTimer.value) clearInterval(emailTimer.value);
  }

  onBeforeUnmount(clearTimers);

  const mobileBindingRules = {
    mobile: [
      { required: true, message: "请输入手机号", trigger: "blur" },
      {
        pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
        message: "请输入正确的手机号码",
        trigger: "blur",
      },
    ],
    code: [{ required: true, message: "请输入验证码", trigger: "blur" }],
    password: [{ required: true, message: "请输入当前密码", trigger: "blur" }],
  };

  const emailBindingRules = {
    email: [
      { required: true, message: "请输入邮箱", trigger: "blur" },
      {
        pattern: /\w[-\w.+]*@([A-Za-z0-9][-A-Za-z0-9]+\.)+[A-Za-z]{2,14}/,
        message: "请输入正确的邮箱地址",
        trigger: "blur",
      },
    ],
    code: [{ required: true, message: "请输入验证码", trigger: "blur" }],
    password: [{ required: true, message: "请输入当前密码", trigger: "blur" }],
  };

  const userProfileRules = {
    nickname: [{ required: true, message: "请输入昵称", trigger: "blur" }],
  };

  const passwordChangeRules = {
    oldPassword: [{ required: true, message: "请输入原密码", trigger: "blur" }],
    newPassword: [
      { required: true, message: "请输入新密码", trigger: "blur" },
      { min: 6, max: 20, message: "密码长度为 6 至 20 位", trigger: "blur" },
    ],
    confirmPassword: [
      { required: true, message: "请再次输入新密码", trigger: "blur" },
      {
        validator: (_rule: unknown, value: string, callback: (error?: Error) => void) => {
          if (value !== passwordChangeForm.newPassword) {
            callback(new Error("两次输入的密码不一致"));
            return;
          }
          callback();
        },
        trigger: "blur",
      },
    ],
  };

  return {
    DialogType,
    dialogState,
    userProfileFormRef,
    passwordChangeFormRef,
    mobileBindingFormRef,
    emailBindingFormRef,
    userProfileForm,
    passwordChangeForm,
    mobileUpdateForm,
    emailUpdateForm,
    mobileCountdown,
    emailCountdown,
    userProfileRules,
    passwordChangeRules,
    mobileBindingRules,
    emailBindingRules,
    handleOpenDialog,
    handleUnbindMobile,
    handleUnbindEmail,
    handleSendMobileCode,
    handleSendEmailCode,
    handleSubmit,
    isSaving,
    handleCancel,
    clearTimers,
  };
}
