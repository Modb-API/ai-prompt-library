"use strict";
const $ = (id) => document.getElementById(id),
  form = document.querySelector("form"),
  inputs = [...form.querySelectorAll("input,textarea,select")];
const json = (obj) => JSON.stringify(obj, null, 2);
function validModel(model) {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._/-]{0,149}$/.test(model))
    throw Error("请核对模型 ID。");
}
let sequence = 0;

async function compute([a, b, c, d, e, f, g, h, i]) {
  const library = [
    [
      "电商 · 商品页",
      "保温杯，450 mL，杯体重 230 g，蓝色。",
      "给出标题、三条卖点与一条待确认信息。",
      "数字须逐字一致；不能编造保温时长。",
    ],
    [
      "客服 · 工单",
      "收到的包裹缺一件配件，周六前要用。",
      "按诉求、紧急程度、补问、回复草稿输出。",
      "不承诺未经确认的发货时间。",
    ],
    [
      "教育 · 练习",
      "学生把 1/4 + 1/4 写成 2/8。",
      "写一段引导提问、一个图形比喻和一道迁移练习。",
      "说明分母的含义；另附答案。",
    ],
    [
      "产品 · 访谈",
      "三位受访者中两人找不到导出入口，一人不知道文件格式。",
      "按观察、支持人数、假设、下一步实验整理。",
      "区分原话与推断，不能扩大样本范围。",
    ],
    [
      "工程 · 发布说明",
      "新增批量导入；修复导出时小数被截断；不再兼容旧版表头。",
      "按新增、修复、迁移影响编写发布说明。",
      "显式指出旧表头风险，不虚构迁移脚本。",
    ],
    [
      "运营 · 复盘",
      "报名 240 人，签到 144 人，问卷收回 72 份。",
      "列出签到率、签到者问卷回收率、后续假设。",
      "写出两个分母；结果应为 60% 和 50%。",
    ],
  ];
  const [, sample, task, rule] = library[inputs[0].selectedIndex];
  return [
    a,
    `面向${b}，${task}\n格式：${d}。仅依据给出的材料，缺失信息标记为“待确认”。\n\n材料：\n${c || sample}\n\n验收：${c ? "逐项引用原始材料，所有数字需有依据，缺失项不可自行补齐。" : rule}`,
  ];
}
async function render() {
  const run = ++sequence;
  $("status").textContent = "";
  try {
    if (
      !form.checkValidity() ||
      inputs.some((x) => x.required && x.type === "textarea" && !x.value.trim())
    )
      throw Error("请填写必填项，并检查数字范围。");
    const [title, result, note = ""] = await compute(
      inputs.map((x) => (x.type === "number" ? x.valueAsNumber : x.value)),
    );
    if (run !== sequence) return;
    $("headline").textContent = title;
    $("output").textContent = result;
    $("tip").textContent = note;
    $("copy").disabled = false;
  } catch (error) {
    if (run !== sequence) return;
    $("headline").textContent = "请检查输入";
    $("output").textContent = error.message;
    $("tip").textContent = "";
    $("copy").disabled = true;
  }
}
form.addEventListener("input", render);
form.addEventListener("reset", () => queueMicrotask(render));
form.addEventListener("submit", (event) => event.preventDefault());
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("output").textContent);
    $("status").textContent = "已复制";
  } catch {
    const range = document.createRange();
    range.selectNodeContents($("output"));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $("status").textContent = "已选中，请手动复制";
  }
};
render();
