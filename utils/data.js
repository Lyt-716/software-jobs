// utils/data.js —— 模拟数据（练习用）
// 面向软件工程技术专业：开发 / 测试 / 鸿蒙 / 嵌入式 等方向
// 企业名称均为虚构，仅用于练习
// 职责/要求用 \n 分行，详情页按行显示

const jobs = [
  {
    id: 1,
    title: 'Java 后端开发工程师',
    salary: '10-18K/月',
    location: '广州',
    degree: '本科及以上',
    tags: ['Java', 'Spring Boot', 'MySQL', 'Redis'],
    company: '星河科技',
    companyFull: '星河科技有限公司',
    logo: '/images/co-xinghe.png',
    direction: '后端开发',
    category: '社会招聘',
    checked: '2026-11-20',
    deadline: '招满即止',
    intro: '参与后台服务开发，负责接口设计与数据库优化',
    responsibility: '1、负责公司核心业务系统的后端开发，参与需求分析与技术方案设计；\n2、设计和维护 RESTful 接口，编写接口文档并与前端联调；\n3、负责 MySQL 数据库表结构设计与慢查询优化，保障接口响应性能；\n4、参与代码评审，输出单元测试，保证代码质量与可维护性；\n5、参与版本发布与线上问题排查，配合运维完成服务监控。',
    requirement: '1、计算机或软件工程相关专业，本科及以上学历；\n2、熟悉 Java 基础与面向对象编程，了解集合、多线程等核心知识；\n3、了解 Spring Boot 框架与 MySQL 数据库，写过完整的项目模块；\n4、了解 Git 版本管理与 Maven 构建工具；\n5、有实际项目经验或在校项目作品优先，责任心强、乐于沟通。'
  },
  {
    id: 2,
    title: '前端开发工程师',
    salary: '9-15K/月',
    location: '深圳',
    degree: '本科及以上',
    tags: ['Vue', 'JavaScript', 'HTML/CSS', 'Git'],
    company: '云途信息',
    companyFull: '云途信息技术有限公司',
    logo: '/images/co-yuntu.png',
    direction: '前端开发',
    category: '校园招聘',
    checked: '2026-11-18',
    deadline: '2026-12-31',
    intro: '负责 Web 前端页面开发，配合后端完成数据交互',
    responsibility: '1、根据 UI 设计稿完成 Web 页面的开发与还原，保证多端兼容；\n2、开发与维护可复用的前端组件，沉淀团队组件库；\n3、对接后端接口，完成数据渲染、表单校验与异常处理；\n4、参与前端性能优化（首屏加载、图片懒加载、打包瘦身）；\n5、跟进前端新技术，定期在组内做技术分享。',
    requirement: '1、软件工程相关专业，本科及以上学历；\n2、掌握 HTML/CSS/JavaScript 基础，理解盒模型与 Flex 布局；\n3、了解 Vue 框架，能独立完成组件编写与接口联调；\n4、注重代码规范，会使用 Git 进行协作开发；\n5、有个人作品、开源项目或校园网站建设经验者优先。'
  },
  {
    id: 3,
    title: '软件测试工程师（功能测试）',
    salary: '8-13K/月',
    location: '广州',
    degree: '本科及以上',
    tags: ['功能测试', '测试用例', '黑盒测试', '缺陷管理'],
    company: '智联软件',
    companyFull: '智联软件有限公司',
    logo: '/images/co-zhilian.png',
    direction: '软件测试',
    category: '社会招聘',
    checked: '2026-11-22',
    deadline: '招满即止',
    intro: '负责产品功能测试，编写测试用例，跟踪缺陷',
    responsibility: '1、根据需求文档设计测试用例，覆盖正常流、异常流与边界场景；\n2、执行功能测试与回归测试，记录并跟踪缺陷全生命周期；\n3、使用接口工具对后端接口做初步验证，核对页面、接口与数据库三方数据一致性；\n4、编写测试报告，统计缺陷分布，评估版本质量并给出上线建议；\n5、与开发、产品保持沟通，推动缺陷及时修复与验收。',
    requirement: '1、软件工程相关专业，本科及以上学历；\n2、了解软件测试流程与缺陷生命周期，熟悉等价类、边界值、场景法等用例设计方法；\n3、会用 Postman 等接口工具做接口验证，了解 HTTP 状态码；\n4、会使用 SQL 查询数据库核对数据（如 MySQL + Navicat）；\n5、细心耐心，责任心强，有测试项目经验者优先。'
  },
  {
    id: 4,
    title: '鸿蒙应用开发工程师',
    salary: '12-20K/月',
    location: '深圳',
    degree: '本科及以上',
    tags: ['ArkTS', 'ArkUI', 'HarmonyOS', '应用开发'],
    company: '格物智能',
    companyFull: '格物智能科技有限公司',
    logo: '/images/co-gewu.png',
    direction: '鸿蒙开发',
    category: '校园招聘',
    checked: '2026-11-19',
    deadline: '2027-06-30',
    intro: '基于 ArkTS 开发 HarmonyOS 原生应用',
    responsibility: '1、基于 ArkTS / ArkUI 完成 HarmonyOS 原生应用的页面与功能开发；\n2、参与应用架构设计，实现页面路由、状态管理与数据持久化；\n3、适配手机、平板等多形态设备，完成多端部署与体验优化；\n4、配合产品与设计完成需求评审，输出技术方案；\n5、参与应用上架流程，跟进版本迭代与线上问题修复。',
    requirement: '1、软件工程相关专业，本科及以上学历；\n2、了解 ArkTS 语法与 ArkUI 声明式开发范式；\n3、有 HarmonyOS 应用开发经验或通过华为官方认证者优先；\n4、会使用 DevEco Studio 完成应用调试与真机运行；\n5、学习能力强，对鸿蒙生态有浓厚兴趣。'
  },
  {
    id: 5,
    title: '嵌入式开发工程师',
    salary: '11-18K/月',
    location: '东莞',
    degree: '本科及以上',
    tags: ['C/C++', '嵌入式 Linux', '驱动开发'],
    company: '蓝鲸数据',
    companyFull: '蓝鲸数据科技有限公司',
    logo: '/images/co-lanjing.png',
    direction: '嵌入式开发',
    category: '社会招聘',
    checked: '2026-11-17',
    deadline: '招满即止',
    intro: '负责嵌入式系统软件开发与调试',
    responsibility: '1、负责嵌入式产品的应用层软件开发，编写稳定可靠的 C/C++ 代码；\n2、配合硬件工程师完成板级联调，定位通信与时序问题；\n3、维护与优化底层驱动，保障外设（串口、网络、存储）稳定运行；\n4、编写模块测试程序，验证功能与性能指标；\n5、编写技术文档，沉淀调试经验与版本记录。',
    requirement: '1、软件工程、计算机相关专业，本科及以上学历；\n2、掌握 C/C++ 语言，理解指针、内存管理与常见数据结构；\n3、了解嵌入式 Linux 开发流程，会用交叉编译与串口调试；\n4、动手能力强，能阅读芯片手册与硬件原理图；\n5、有单片机或嵌入式比赛、项目经验者优先。'
  },
  {
    id: 6,
    title: '移动端开发工程师（Android）',
    salary: '10-17K/月',
    location: '佛山',
    degree: '本科及以上',
    tags: ['Kotlin', 'Android', 'Java', 'MVVM'],
    company: '远航网络',
    companyFull: '远航网络科技有限公司',
    logo: '/images/co-yuanhang.png',
    direction: '移动端开发',
    category: '社会招聘',
    checked: '2026-11-15',
    deadline: '招满即止',
    intro: '负责 Android 客户端开发与维护',
    responsibility: '1、负责公司 Android 客户端的功能开发与日常维护；\n2、按 UI 规范实现页面，处理不同机型的适配问题；\n3、对接服务端接口，完成数据缓存与离线场景处理；\n4、参与应用性能优化（启动速度、内存占用、崩溃率）；\n5、跟进线上崩溃与用户反馈，持续迭代修复。',
    requirement: '1、软件工程相关专业，本科及以上学历；\n2、掌握 Java 或 Kotlin，了解 Android 四大组件与常用控件；\n3、了解 MVVM 等常用架构模式，用过主流网络库与图片库；\n4、会使用 Git 协作，能独立完成一个完整 App 模块；\n5、有自己的 App 作品或开源项目者优先。'
  },
  {
    id: 7,
    title: '测试开发工程师',
    salary: '13-22K/月',
    location: '广州',
    degree: '本科及以上',
    tags: ['Python', '自动化测试', '接口测试', '测试用例'],
    company: '星辰科技',
    companyFull: '星辰科技有限公司',
    logo: '/images/co-xingchen.png',
    direction: '软件测试',
    category: '社会招聘',
    checked: '2026-11-21',
    deadline: '招满即止',
    intro: '编写自动化测试脚本，提升测试效率',
    responsibility: '1、开发与维护自动化测试脚本，覆盖核心回归场景；\n2、搭建接口自动化框架，沉淀公共校验与断言方法；\n3、开发内部测试小工具，减少重复手工操作；\n4、把自动化用例接入持续集成，输出自动化测试报告；\n5、与功能测试配合，推动测试效率与质量指标提升。',
    requirement: '1、软件工程相关专业，本科及以上学历；\n2、掌握 Python 基础，能独立编写脚本与简单工具；\n3、了解接口测试流程，熟悉 HTTP 协议与常见状态码；\n4、了解至少一种自动化测试框架（如 pytest、unittest）；\n5、有自动化测试或测试工具开发经验者优先。'
  },
  {
    id: 8,
    title: 'Python 数据开发工程师',
    salary: '11-19K/月',
    location: '珠海',
    degree: '本科及以上',
    tags: ['Python', 'SQL', '数据处理', 'ETL'],
    company: '简云科技',
    companyFull: '简云科技有限公司',
    logo: '/images/co-jianyun.png',
    direction: '数据开发',
    category: '社会招聘',
    checked: '2026-11-16',
    deadline: '招满即止',
    intro: '负责数据采集、清洗与处理',
    responsibility: '1、编写数据采集与清洗脚本，保障入库数据的完整与准确；\n2、维护 ETL 数据管道，监控任务运行并及时处理失败告警；\n3、配合分析师完成取数需求，优化慢 SQL 与任务耗时；\n4、参与数据表的建模与字段规划，完善数据字典；\n5、沉淀数据处理脚本库，提升团队复用率。',
    requirement: '1、软件工程相关专业，本科及以上学历；\n2、掌握 Python，熟悉 pandas 等常用数据处理库；\n3、熟悉 SQL，能编写多表关联与聚合查询；\n4、了解常见数据仓库概念（维表、事实表、分区）；\n5、做事严谨，对数据敏感，有数据类项目经验者优先。'
  },
  {
    id: 9,
    title: 'Web 前端开发工程师（实习）',
    salary: '200-300元/天',
    location: '广州',
    degree: '本科在读',
    tags: ['Vue', 'JavaScript', '前端工程化'],
    company: '星河科技',
    companyFull: '星河科技有限公司',
    logo: '/images/co-xinghe.png',
    direction: '前端开发',
    category: '实习岗位',
    checked: '2026-11-23',
    deadline: '2026-12-31',
    intro: '面向软件工程专业在校生的前端实习岗',
    responsibility: '1、在导师指导下完成页面开发、组件编写与问题修复；\n2、参与需求评审，学习从设计稿到上线的完整流程；\n3、负责部分页面的接口联调与样式还原；\n4、整理开发笔记与常见问题文档，参与组内分享；\n5、完成导师安排的其他前端相关工作。',
    requirement: '1、软件工程相关专业在校生，可实习 4-6 个月；\n2、了解 HTML/CSS/JavaScript 基础语法；\n3、了解 Vue 框架更佳，学习能力强；\n4、每周可保证 4 天以上到岗；\n5、有课堂项目或个人作品者优先。'
  },
  {
    id: 10,
    title: '后端开发工程师（实习）',
    salary: '250-350元/天',
    location: '深圳',
    degree: '本科在读',
    tags: ['Java', 'MySQL', 'Spring Boot'],
    company: '云途信息',
    companyFull: '云途信息技术有限公司',
    logo: '/images/co-yuntu.png',
    direction: '后端开发',
    category: '实习岗位',
    checked: '2026-11-20',
    deadline: '招满即止',
    intro: '面向软件工程专业在校生的后端实习岗',
    responsibility: '1、参与后台接口开发、数据库设计与联调测试；\n2、在导师带教下完成小模块的独立开发与自测；\n3、学习并参与接口文档编写与代码评审；\n4、协助排查测试环境问题，积累线上问题处理经验；\n5、完成导师安排的其他后端相关工作。',
    requirement: '1、软件工程相关专业在校生，可实习 4-6 个月；\n2、掌握 Java 基础，了解 MySQL 数据库；\n3、了解 Spring Boot 框架更佳；\n4、每周可保证 4 天以上到岗；\n5、有课程设计或项目实践者优先。'
  },
  {
    id: 11,
    title: '软件测试工程师（实习）',
    salary: '150-220元/天',
    location: '广州',
    degree: '本科在读',
    tags: ['功能测试', '测试用例', 'Postman'],
    company: '智联软件',
    companyFull: '智联软件有限公司',
    logo: '/images/co-zhilian.png',
    direction: '软件测试',
    category: '实习岗位',
    checked: '2026-11-24',
    deadline: '2027-03-31',
    intro: '面向软件工程专业在校生的测试实习岗',
    responsibility: '1、在测试导师指导下执行功能测试用例并记录结果；\n2、学习编写测试用例，参与需求评审并提出疑问；\n3、使用缺陷管理系统提交 Bug，跟踪修复进度并做回归验证；\n4、用接口工具做简单的接口验证，核对页面数据；\n5、协助整理测试报告与测试数据。',
    requirement: '1、软件工程相关专业在校生，可实习 4-6 个月；\n2、了解软件测试基本概念与用例设计方法；\n3、会用 Postman 或了解 HTTP 请求更佳；\n4、细心踏实，愿意从手工测试做起；\n5、每周可保证 4 天以上到岗。'
  },
  {
    id: 12,
    title: '鸿蒙开发实习生',
    salary: '180-280元/天',
    location: '深圳',
    degree: '本科在读',
    tags: ['ArkTS', 'DevEco Studio', 'HarmonyOS'],
    company: '格物智能',
    companyFull: '格物智能科技有限公司',
    logo: '/images/co-gewu.png',
    direction: '鸿蒙开发',
    category: '实习岗位',
    checked: '2026-11-24',
    deadline: '2027-04-30',
    intro: 'HarmonyOS 应用开发实习，导师一对一带教',
    responsibility: '1、在导师指导下用 ArkTS 完成应用页面的开发与调试；\n2、参与实训项目的功能拆解，负责部分页面与组件实现；\n3、学习应用签名、真机运行与多设备适配流程；\n4、记录开发过程问题，整理常见坑点文档；\n5、参与每周组内的进度同步与代码走查。',
    requirement: '1、软件工程相关专业在校生，可实习 4-6 个月；\n2、了解 ArkTS 或其他前端语言基础；\n3、装好 DevEco Studio、跑过官方 Demo 更佳；\n4、通过 HarmonyOS 基础认证者优先；\n5、每周可保证 4 天以上到岗。'
  },
  {
    id: 13,
    title: 'Python 数据分析（实习）',
    salary: '150-250元/天',
    location: '珠海',
    degree: '本科在读',
    tags: ['Python', 'SQL', 'Excel', '数据可视化'],
    company: '简云科技',
    companyFull: '简云科技有限公司',
    logo: '/images/co-jianyun.png',
    direction: '数据开发',
    category: '实习岗位',
    checked: '2026-11-25',
    deadline: '招满即止',
    intro: '数据方向实习岗，从取数到报表全流程参与',
    responsibility: '1、在导师指导下完成日常取数与报表更新；\n2、用 Python / SQL 做数据清洗与基础统计分析；\n3、协助制作可视化报表，学习图表选型与表达；\n4、参与业务数据的周会讲解，练习数据表达；\n5、整理分析结论，沉淀成简单分析文档。',
    requirement: '1、软件工程相关专业在校生，可实习 4-6 个月；\n2、掌握 Python 或 SQL 基础，会用 Excel 透视表；\n3、对数据敏感，表达清晰；\n4、每周可保证 4 天以上到岗；\n5、有数据类课程作业或比赛经验者优先。'
  },
  {
    id: 14,
    title: '嵌入式软件工程师（校招）',
    salary: '9-14K/月',
    location: '惠州',
    degree: '本科及以上',
    tags: ['C语言', '单片机', '串口通信'],
    company: '蓝鲸数据',
    companyFull: '蓝鲸数据科技有限公司',
    logo: '/images/co-lanjing.png',
    direction: '嵌入式开发',
    category: '校园招聘',
    checked: '2026-11-26',
    deadline: '2027-05-31',
    intro: '面向应届生的嵌入式软件岗，导师带教',
    responsibility: '1、参与智能硬件产品的嵌入式软件开发；\n2、编写与维护串口、网络通信相关模块；\n3、配合硬件团队完成整机联调与老化测试；\n4、编写模块自测程序与调试记录；\n5、参与产品量产前的软件验收与文档整理。',
    requirement: '1、软件工程、计算机相关专业，本科及以上学历；\n2、掌握 C 语言基础，了解单片机开发流程；\n3、了解串口通信与常用总线协议（I2C/SPI）；\n4、动手能力强，有电子类竞赛或项目经验者优先；\n5、愿意长期深耕嵌入式方向。'
  },
  {
    id: 15,
    title: 'Java 开发工程师',
    salary: '8-14K/月',
    location: '中山',
    degree: '本科及以上',
    tags: ['Java', 'Spring Boot', 'MySQL', 'Linux'],
    company: '远航网络',
    companyFull: '远航网络科技有限公司',
    logo: '/images/co-yuanhang.png',
    direction: '后端开发',
    category: '社会招聘',
    checked: '2026-11-26',
    deadline: '招满即止',
    intro: '参与企业管理系统的后端开发与维护',
    responsibility: '1、负责企业管理系统模块的后端开发与迭代；\n2、编写业务接口与定时任务，保障系统稳定运行；\n3、参与数据库设计优化，处理慢查询与数据迁移；\n4、在 Linux 服务器上完成应用部署与日志排查；\n5、配合测试完成缺陷修复与版本发布。',
    requirement: '1、软件工程相关专业，本科及以上学历；\n2、掌握 Java 基础，了解 Spring Boot 与 MySQL；\n3、了解 Linux 常用命令与基本部署流程；\n4、有完整项目开发经验者优先；\n5、适应中小团队节奏，沟通主动。'
  },
  {
    id: 16,
    title: '前端开发工程师（Vue）',
    salary: '9-15K/月',
    location: '江门',
    degree: '本科及以上',
    tags: ['Vue', 'ElementPlus', 'ECharts', 'Git'],
    company: '星辰科技',
    companyFull: '星辰科技有限公司',
    logo: '/images/co-xingchen.png',
    direction: '前端开发',
    category: '社会招聘',
    checked: '2026-11-27',
    deadline: '招满即止',
    intro: '负责数据可视化平台的前端开发',
    responsibility: '1、负责数据可视化平台的前端页面开发与维护；\n2、基于 ECharts 实现各类统计图表与交互效果；\n3、基于组件库封装业务组件，统一交互规范；\n4、对接后端接口，处理大数据量列表的分页与性能优化；\n5、参与前端代码评审与团队技术分享。',
    requirement: '1、软件工程相关专业，本科及以上学历；\n2、掌握 Vue 框架与 JavaScript ES6 语法；\n3、了解 ECharts 或其他图表库更佳；\n4、注重还原度与用户体验，有可视化项目优先；\n5、有良好的编码习惯与文档意识。'
  },
  {
    id: 17,
    title: '功能测试工程师',
    salary: '7-12K/月',
    location: '肇庆',
    degree: '大专及以上',
    tags: ['功能测试', '测试用例', '缺陷管理', 'App测试'],
    company: '星河科技',
    companyFull: '星河科技有限公司',
    logo: '/images/co-xinghe.png',
    direction: '软件测试',
    category: '社会招聘',
    checked: '2026-11-27',
    deadline: '招满即止',
    intro: '负责App与Web端的功能测试与验收',
    responsibility: '1、负责 App 与 Web 端功能测试，制定测试计划与用例；\n2、执行兼容性测试（不同机型、分辨率、系统版本）；\n3、提交缺陷并跟踪闭环，输出缺陷统计分析；\n4、参与版本验收，评估发布风险并给出结论；\n5、沉淀测试用例库，持续补充异常与边界场景。',
    requirement: '1、大专及以上学历，软件相关专业优先；\n2、了解功能测试流程与用例设计方法；\n3、做事细致， bug 描述清晰可复现；\n4、会用禅道等缺陷管理工具更佳；\n5、有 App 测试或实习经验者优先。'
  },
  {
    id: 18,
    title: 'Android 开发实习生',
    salary: '150-250元/天',
    location: '佛山',
    degree: '本科在读',
    tags: ['Kotlin', 'Android Studio', 'UI开发'],
    company: '远航网络',
    companyFull: '远航网络科技有限公司',
    logo: '/images/co-yuanhang.png',
    direction: '移动端开发',
    category: '实习岗位',
    checked: '2026-11-27',
    deadline: '2027-04-30',
    intro: 'Android 客户端实习，参与真实项目迭代',
    responsibility: '1、在导师指导下完成 Android 页面 UI 开发与交互实现；\n2、参与接口联调，学习网络请求与本地缓存处理；\n3、参与版本迭代的功能自测与问题修复；\n4、学习使用调试与性能分析工具定位问题；\n5、整理个人学习笔记，参与组内分享。',
    requirement: '1、软件工程相关专业在校生，可实习 4-6 个月；\n2、掌握 Java 或 Kotlin 基础；\n3、用过 Android Studio 跑过项目更佳；\n4、每周可保证 4 天以上到岗；\n5、对移动开发有兴趣，愿意动手实践。'
  }
]

// 公司名 → logo（云端旧数据补 logo 用）
const LOGO_MAP = {
  '星河科技': '/images/co-xinghe.png',
  '云途信息': '/images/co-yuntu.png',
  '智联软件': '/images/co-zhilian.png',
  '格物智能': '/images/co-gewu.png',
  '蓝鲸数据': '/images/co-lanjing.png',
  '远航网络': '/images/co-yuanhang.png',
  '星辰科技': '/images/co-xingchen.png',
  '简云科技': '/images/co-jianyun.png'
}

// 公司名 → 企业介绍
const COMPANY_INTRO = {
  '星河科技': '星河科技有限公司，专注企业级软件研发，业务覆盖后端服务、前端产品与质量保障团队，团队氛围年轻，重视应届生培养。',
  '云途信息': '云途信息技术有限公司，深耕 Web 与小程序产品，拥有成熟的 Vue 技术栈与组件体系，实习转正机会多。',
  '智联软件': '智联软件有限公司，主打质量服务，测试团队规模大，手工与自动化并重，非常适合测试方向的同学成长。',
  '格物智能': '格物智能科技有限公司，HarmonyOS 生态服务商，参与多款鸿蒙原生应用开发，导师均为华为认证开发者。',
  '蓝鲸数据': '蓝鲸数据科技有限公司，专注智能硬件与数据处理，嵌入式团队经验丰富，项目落地到真实量产设备。',
  '远航网络': '远航网络科技有限公司，移动互联网公司，自有 Android 客户端产品线，用户量稳定，迭代节奏快。',
  '星辰科技': '星辰科技有限公司，以测试开发与数据平台见长，自研自动化框架与可视化平台，技术氛围浓厚。',
  '简云科技': '简云科技有限公司，数据服务提供商，ETL 与数据分析团队完整，实习期间即可接触真实业务数据。'
}

// 按 id 查找职位
function getJobById(id) {
  return jobs.find(function (j) { return j.id === Number(id) })
}

// 按公司名查介绍
function getCompanyIntro(name) {
  return COMPANY_INTRO[name] || ''
}

// ===== 求职者的完整简历（聊天里一键发送用） =====
const MY_RESUME_CARD = {
  name: '林晓',
  base: '22岁 · 女 · 本科',
  school: '广东工商职业技术大学',
  major: '软件工程技术 · 2027届本科',
  phone: '138****6688',
  email: 'linxiao@example.com',
  expect: '功能测试 / 测试助理 / 手机测试 · 广州 / 深圳',
  skills: ['功能测试', '测试用例设计', 'Postman', 'MySQL', 'Navicat', '缺陷管理'],
  certs: ['全国计算机二级', 'HarmonyOS 应用开发者基础认证（89分）', '英语四级（备考中）'],
  projects: [
    { name: '校园新闻发布系统 · 功能测试与接口测试', desc: '负责角色权限流程测试；用 Postman 验证登录接口（正确/错密/不存在账号）、无 Token 与越权访问；对分页参数做边界值测试；用 Navicat 对比页面、接口、数据库三方数据一致性。' },
    { name: 'HarmonyOS 应用开发实训', desc: '完成计算器、桌面卡片等多个 ArkTS 实训项目，通过华为官方基础认证，熟悉 DevEco Studio 开发调试流程。' }
  ],
  self: '细心耐心，测试用例覆盖意识强；熟悉黑盒用例设计（等价类/边界值/场景法），能独立完成功能测试全流程；学习能力强，可实习 4-6 个月并可盖章。'
}

// ===== 人才库推荐人才的完整简历 =====
const TALENTS = [
  {
    name: '陈同学', degree: '本科在读', school: '广东工商职业技术大学', skill: '功能测试 / 等价类 / 边界值 / Postman', match: 92,
    avatar: '/images/avatar-me.png', intro: '做过校园新闻发布系统的功能测试与接口测试，熟悉黑盒用例设计。',
    base: '21岁 · 女 · 本科在读（2027届）',
    major: '软件工程技术',
    phone: '137****2211', email: 'chen@example.com',
    expect: '功能测试 / 测试执行 · 广州 / 佛山',
    skills: ['功能测试', '测试用例设计', 'Postman', 'MySQL', '缺陷跟踪'],
    certs: ['全国计算机二级', '软件评测师（初级备考中）'],
    projects: [
      { name: '校园新闻发布系统 · 功能与接口测试', desc: '设计 60+ 条功能测试用例，覆盖角色权限与异常输入；接口层验证登录、列表查询与越权访问；Navicat 核对三方数据一致性，缺陷复现率 100%。' }
    ],
    self: '测试思维扎实，Bug 描述清晰可复现；做事细致，责任心强，可实习 4-6 个月。'
  },
  {
    name: '李同学', degree: '本科', school: '华南理工大学', skill: 'Java / Spring Boot / MySQL', match: 88,
    avatar: '/images/avatar-hr.png', intro: '有两个 Spring Boot 项目经验，负责后端接口和数据库设计。',
    base: '22岁 · 男 · 本科（2027届）',
    major: '软件工程',
    phone: '136****3322', email: 'li@example.com',
    expect: 'Java 后端开发 · 深圳 / 广州',
    skills: ['Java', 'Spring Boot', 'MySQL', 'Redis', 'Git'],
    certs: ['全国计算机二级', '英语六级'],
    projects: [
      { name: '在线选课系统 · 后端开发', desc: '负责选课、退课核心接口开发；Redis 缓存热点课程数据，QPS 提升约 3 倍；编写接口文档并配合前端联调。' },
      { name: '个人博客系统', desc: 'Spring Boot + MyBatis 实现文章管理与评论模块，部署于云服务器。' }
    ],
    self: '编码规范，注重接口设计合理性；有完整的数据库建模经验，抗压能力强。'
  },
  {
    name: '王同学', degree: '本科', school: '珠海科技学院', skill: 'ArkTS / HarmonyOS / ArkUI', match: 85,
    avatar: '/images/avatar-recruiter.png', intro: '通过 HarmonyOS 应用开发者基础认证，做过计算器与桌面卡片实训。',
    base: '21岁 · 男 · 本科（2027届）',
    major: '软件工程技术',
    phone: '135****4433', email: 'wang@example.com',
    expect: '鸿蒙应用开发 · 深圳 / 珠海',
    skills: ['ArkTS', 'ArkUI', 'HarmonyOS', 'DevEco Studio'],
    certs: ['HarmonyOS 应用开发者基础认证（89分）'],
    projects: [
      { name: '记账应用 acountBook', desc: '使用 ArkTS 完成记账页面、数据持久化与桌面卡片；支持多端预览适配。' },
      { name: '视频播放器实训', desc: '基于 AVPlayer 实现本地视频播放、进度条与横竖屏切换。' }
    ],
    self: '对鸿蒙生态热情高，动手能力强；已有多个实训作品，希望在鸿蒙方向长期发展。'
  },
  {
    name: '赵同学', degree: '大专', school: '广东科学技术职业学院', skill: 'Vue / JavaScript / HTML', match: 79,
    avatar: '/images/avatar-recruiter.png', intro: '前端页面开发经验，熟悉 Vue 组件与响应式布局。',
    base: '21岁 · 女 · 大专（2027届）',
    major: '计算机应用技术',
    phone: '139****5544', email: 'zhao@example.com',
    expect: '前端开发 / 前端实习 · 广州 / 中山',
    skills: ['Vue', 'JavaScript', 'HTML/CSS', '微信小程序'],
    certs: ['全国计算机一级', '英语四级（备考中）'],
    projects: [
      { name: '校园二手交易平台（小程序）', desc: '负责商品列表、详情与发布页开发；实现图片上传与分类筛选；上线后累计用户 300+。' }
    ],
    self: '页面还原度高，交互细节把控好；学习意愿强，期望从前端实习做起。'
  }
]

// ===== 招聘者演示会话的预置聊天记录 =====
// 消息列表的预览直接取每段最后一条；点进聊天框看到的也是同一份，保证对得上
const DEMO_CHAT_HISTORY = {
  '陈同学': [
    { me: false, text: 'HR您好，我投递了贵司的功能测试实习岗，想问下岗位还在招吗？', ts: Date.now() - 6 * 60 * 1000 },
    { me: true, text: '你好，还在招的～请问可以实习 4-6 个月吗？学校支持盖章吗？', ts: Date.now() - 4 * 60 * 1000 },
    { me: false, text: '您好，我对测试岗位很感兴趣', ts: Date.now() - 2 * 60 * 1000 }
  ],
  '李同学': [
    { me: false, text: 'HR您好，我投递了贵司的 Java 后端岗位，简历已经投过去了～', ts: Date.now() - 28 * 60 * 60 * 1000 },
    { me: true, text: '好的，收到了！方便的话可以来深圳面试吗？', ts: Date.now() - 27 * 60 * 60 * 1000 },
    { me: false, text: '简历已投递，期待回复～', ts: Date.now() - 26 * 60 * 60 * 1000 }
  ],
  '王同学': [
    { me: false, text: 'HR您好，收到面试通知了，谢谢！', ts: Date.now() - 2 * 24 * 60 * 60 * 1000 - 3 * 60 * 60 * 1000 },
    { me: true, text: '不客气～你这边什么时间方便？我们安排一下面试。', ts: Date.now() - 2 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000 },
    { me: false, text: '面试时间可以约在下周一吗？', ts: Date.now() - 2 * 24 * 60 * 60 * 1000 - 60 * 60 * 1000 }
  ]
}

module.exports = {
  jobs: jobs,
  getJobById: getJobById,
  getCompanyIntro: getCompanyIntro,
  LOGO_MAP: LOGO_MAP,
  MY_RESUME_CARD: MY_RESUME_CARD,
  TALENTS: TALENTS,
  DEMO_CHAT_HISTORY: DEMO_CHAT_HISTORY
}
