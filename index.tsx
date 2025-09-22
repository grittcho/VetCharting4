import React, { useState, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

// ============================================================================
// START: API Key Configuration
// ============================================================================
// ❗️ 重要：請將下方的 "YOUR_API_KEY_HERE" 替換成您自己的 Google AI API 金鑰。
// ❗️ IMPORTANT: To enable translations, replace "YOUR_API_KEY_HERE" below
// with your actual Google AI API Key.
const API_KEY = "AIzaSyCxEsxcBQS7ivwM7838KZXm-5PpG7PifvQ";
// ============================================================================
// END: API Key Configuration
// ============================================================================


// Initialize the AI client only if the API key is provided.
let ai: GoogleGenAI | null = null;
if (API_KEY && API_KEY !== "YOUR_API_KEY_HERE") {
  ai = new GoogleGenAI({ apiKey: API_KEY });
}


// ============================================================================
// START: medicalDictionary.ts
// ============================================================================
/**
 * This file contains a curated bilingual dictionary for medical terms.
 * It is used by the Gemini service to ensure translation accuracy for specific vocabulary.
 * The dictionary is bidirectional (e.g., Chinese to English and English to Chinese).
 */
const MEDICAL_DICTIONARY = `
**量詞 (Quantifiers)**
- 大量: large amount of
- 中量: moderate amount of
- 少量: trace
- 微量: slight trace

**症狀程度 (Symptom Severity)**
- 嚴重: extreme
- 重度: severe
- 中度: moderate
- 輕度: mild
- 些微: slight

**狀態表現 (Condition)**
- 極佳: excellent
- 好/佳: good
- 普通/中等: fair
- 一點: little
- 差: poor
- 不會: none

**頻率 (Frequency)**
- 不停地: constantly
- 暫時地: temporarily
- 陣發的: paroxysmal
- 忽然地: suddenly
- 隔一天: every other day

**方位 (Direction/Position)**
- 近端: proximal
- 遠端: distal
- 前方: anterior
- 後方: posterior
- 上方: superior
- 下方: inferior
- 背面: dorsal
- 腹面: ventral
- 前側: cranial
- 後側: caudal
- 右側: Rt.
- 左側: Lt.

**部位 (Body Part)**
- 口腔: oral cavity
- 腹部: abdomen
- 腰部: lumbar
- 胸部: chest
- 肛門線: perianal sac
- 前肢: forelimb (FL)
- 後肢: hindlimb (HL)
- 肩胛: scapular
- 鼻腔: nasal cavity
- 腳趾: digit
- 腳趾甲: toenail
- 腳掌: paw
- 腳墊: foot pad
- 黏膜: mucosa
- 乳腺: mammary gland
- 會陰: perineum
- 軀幹: trunk

**皮膚 (Skin)**
- 脫毛: alopecia
- 水泡: vesicle
- 大泡: bulla (vesicle>1cm)
- 粉刺: comedo
- 囊包: cyst
- 痂: crust
- 皮屑: scale
- 膿包: pustule
- 膿瘍: abscess
- 發疹: eruption
- 風疹: wheal
- 結節: nodule
- 丘疹: papule
- 斑: plaque
- 紅斑/發紅: erythema
- 斑點: macula
- 斑點 (patch): patch (>1cm macule)
- 沉積: hyperpigmentation
- 退色: hypopigmentation
- 瘀點: petechia
- 瘀血: bruise
- 腫脹: swollen
- 僵硬: stiff
- 癢: itch
- 抓: scratch
- 舔: lick
- 搔癢: pruritus
- 潰瘍: ulcer
- 糜爛: erosion
- 油的: greasy
- 脫皮: desquamation

**範圍 (Scope)**
- 彌漫性: diffuse
- 局部的: topical

**顏色 (Color)**
- 深/淺: dark/light
- 無色: colorless
- 淡紅: reddish
- 不透明: opaque
- 透明: transparent

**傷口 (Wound)**
- 傷口: wound
- 傷害: lesion
- 外傷: trauma
- 擦傷: abrasion
- 挫傷: contusion
- 刺傷: stab
- 扭傷: sprain
- 撕裂傷: laceration
- 血液滲出: blood oozing
- 瘉合: heal

**小便 (Urine)**
- 小便: urine
- 失禁: incontinence
- 急迫性尿失禁: urgency incontinence
- 膿尿: pyuria
- 黃濁: cloudy yellow
- 血尿: hematuria
- 無尿: anuria
- 少尿: oliguria
- 多尿: polyuria
- 排尿困難: dysuria
- 腎結石: renal stone
- 膀胱結石: Urolith / bladder stone
- 多飲多尿: Polydipsia/Polyuria (PU/PD)

**大便 (Feces/Stool)**
- 大便: feces/stool
- 糞便評分: fecal score
- 失禁: fecal incontinence
- 便秘: constipation
- 泥狀: mushy
- 柏油狀: tarry
- 成形: formed
- 粒狀便: granular
- 黏液: mucus
- 血便: hematochezia
- 黑便: melena
- 裡急後重: tenesmus

**消化道 (Gastrointestinal)**
- 吞嚥: swallow
- 吞嚥困難: dysphagia
- 食慾: appetite
- 食慾不振: anorexia
- 消化: digestion
- 消化不良: indigestion
- 未消化的: undigested
- 吐血: hematemesis
- 乾嘔: vomiturition
- 逆流: regurgitation
- 下痢: diarrhea
- 長時間禁食: prolonged fasting
- 黃色泡沫狀液體: yellow foamy liquid
- 腹脹: abdominal bloating
- 嗆到: choking
- 胰臟炎: Pancreatitis

**呼吸 (Respiration)**
- 呼吸: respiration
- 發紺: cyanosis
- 痙攣: spasm
- 吐氣: expiration
- 吸氣: aspiration
- 呼吸困難: dyspnea
- 噴嚏: sneeze
- 咳嗽: coughing
- 阻塞: obstruction
- 呼吸急促: tachypnea
- 呼吸緩慢: bradypnea
- 打鼾: snore
- 鼻出血: epistaxis
- 喘氣: panting

**呼吸音 (Breath Sounds)**
- 清晰: clear
- 囉音: rales
- 乾囉音: rhonchi
- 喘息: wheezing
- 喘鳴: stridor
- 爆裂: crackle

**分泌物性狀 (Secretion Characteristics)**
- 黏液狀: mucus-like
- 濃稠: thick
- 黏稠: sticky
- 稀: thin
- 泡沬: frothy
- 血絲: blood-streaked
- 咳出: expectorate
- 流口水: drool

**精神 (Spirit/Mental State)**
- 無精打采/萎靡: lethargy
- 活潑: bright
- 沉靜: quiet
- 恍忽: stupor
- 昏迷: coma
- 敏感: sensitive
- 緊張: nervous
- 攻擊性: aggressive

**步態 (Gait)**
- 步態: gait
- 跛行/跛脚: lameness / limping
- 迴旋: circling
- 運動失調: ataxia
- 輕度癱瘓: paresis
- 完全癱瘓: paralysis
- 蹣跚: stagger
- 步行困難: difficulty in walking
- 蹠行姿態: plantigrade stance

**黏膜 (Mucous Membrane)**
- 黏膜: mucous membrane
- 蒼白: pale (pallor)
- 色素: pigments
- 黃疸: icterus

**耳 (Ear)**
- 耳垢: cerumen / ear wax
- 外炎: otitis externa
- 耳廓: pinna
- 聽力減退: impaired hearing

**牙 (Teeth)**
- 牙垢: dental tartar
- 牙石: dental calculus
- 爛牙: decayed teeth
- 門齒: incisor
- 犬齒: canine
- 前臼: premolar
- 臼齒: molar
- 口臭: halitosis
- 齒齦炎: gingivitis
- 牙周病: Periodontal Disease (PD)
- 全身麻醉下洗牙: scaling under general anesthesia (GA)

**眼 (Eye)**
- 盲: blindness
- 流淚: lacrimation
- 青光眼: glaucoma
- 白內障: cataract
- 眼淚多: overflow of tears
- 視力減退: impaired vision
- 櫻桃眼: Cherry eye
- 乾眼症: Keratoconjunctivitis sicca (KCS)
- 壞死性角膜炎: Corneal sequestration
- 原發性青光眼: Primary glaucoma
- 繼發性青光眼: Secondary glaucoma
- 視網膜退化: Retinal degeneration
- 視網膜發育不良: Retinal dysplasia
- 視網膜剝離: Retinal detachment
- 水晶體異位: Lens luxation
- 葡萄膜炎: Uveitis
- 眼瞼內翻: Entropion
- 睫毛倒生: Trichiasis
- 睫毛異生: Distichiasis
- 角膜失養症: Corneal dystrophy
- 斜視: Strabismus
- 眼球震顫: Nystagmus
- 眨眼: Squinting

**淋巴結 (Lymph Nodes)**
- 顎下: mandibular
- 肩胛前: prescapular
- 腋下: axillary
- 膝膕: popliteal
- 鼠蹊: inguinal

**檢驗 (Examinations)**
- 血液檢查: Blood Examination (BE)
- 心超: echocardiography (Echo)
- 超音波: ultrasound (USG)
- X光檢查: X-ray examination

**其他 (Others)**
- 抖: trembling
- 癲癇: seizure
- 暈倒: syncope
- 昏倒: collapsed
- 停藥: withdrawal
- 益生菌: probiotics
- 普拿疼: panadol
- 犬敏舒: AllertSoft
- 軟膏: ointment
- 失眠: insomnia
- 無感覺: numbness
- 健檢: health examination
- 毛球: fur ball
- 寵物沒來: not attended
- 心肺評估: cardiopulmonary assessment
- 哀鳴: whine
- 心律不整: arrhythmia
- 復發: recurrence
- 硫磺: sulfur dip
- 鋇劑: barium
- 造血針: hematopoietic injection
- 水療: hydrotherapy
- 乾飼料: kibble
- 隱睪症: cryptorchidism
- augmentin: 安滅菌
- carprofen: 卡洛芬
- 異物: Foreign body (FB)

**縮寫 (Abbreviations)**
- a.c.: before meals (飯前)
- a.d.: right ear (右耳)
- a.s.: left ear (左耳)
- a.u.: both ears (兩耳)
- amp.: ampule
- c.: with
- disp.: dispense (配藥)
- gtt(s): drop(s) (滴)
- h.s.: at bedtime (睡前)
- IO: intraosseous (骨內注射)
- Ib.: pound (磅)
- o.d.: right eye (右眼)
- o.s.: left eye (左眼)
- o.u.: both eyes (兩眼)
- p.c.: after meals (飯後)
- p.r.n.: as needed (如果需要)
- q.i.d.: four times a day (一天四次)
- q.o.d.: every other day (每隔一天)
- q.s.: a sufficient quantity (足夠數量)
- stat: immediately (立刻)
- Tbsp., T: tablespoon (一湯匙)
- tsp., t: teaspoon (一茶匙)
- NPO (Nothing by mouth): 禁食/禁水
- r/o (rule out): 排除
- RV (Revisit/Recheck): 回診
- FB: foreign body (異物)
- DM: diabetes (糖尿病)

**常見用字 (Common Phrases)**
- within normal limits: 在正常限度以內
- Receive (XXX) surgery: 接受(XXX)手術
- conducted (XXX) Sx.: 進行(XXX)手術
- POM refill: (回診)拿藥
- POM: 口服藥 (Post Oral Medication)
- Show up: 出現了某個問題
- Needle aspiration: 抽取
- Exercise restriction: 限制運動
- Labored breathing: 呼吸吃力
- reveal: 顯示
- inconsistent: 前後矛盾不一、反覆無常
- wax and wane: 時好時壞
- Post-Sx: 術後
- Parasite prophylaxis: 寄生蟲預防
- Muscle wasting: 肌肉損耗
- Discharge: 出院
- Pain elicited (when~): (~的時候)出現疼痛
- impaired: 受損
- Force feeding: 灌食
- Freeze Dried: 凍乾
- Acupuncture: 針灸
- remains in situ: 在原位
- internal medicine department: 內科
- crouch gait: 蹲步
- Sedative drug 2 hours prior to visit.: 來醫院前兩小時要鎮靜
- vocalize: 嚎叫
- flinches or dodges: 畏縮或閃躲
- steroids Tx: Steroid Treatment (類 grund)

**Cardiac Acronyms**
- CDVD: Chronic Degenerative Valvular Disease
- MMVD: Myxomatous Mitral Valve Degeneration
- DCM: Dilated Cardiomyopathy
- HCM (НСМ): Hypertrophic Cardiomyopathy
- PH / PHT: Pulmonary Hypertension
- HWD: Heartworm Disease

**Respiratory Acronyms**
- NEBA: Non-BA
- B-BAL: Bronchoscopy BronchoAlveolar Lavage
- RFT / PFT: Respiratory / Pulmonary Functional Test
- BM: Bronchomalacia
- TC: Tracheal Collapse
- CB: Chronic Bronchitis
- UAO: Upper Airway Obstruction
- CIRD: Canine Infectious Respiratory Disease
- FLAD: Feline Lower Airway Disease
- FA: Feline Asthma
- URI: Upper Respiratory Infection
- LRTI: Lower Respiratory Tract Infection
- IAD: Inflammatory Airway Disease
- IPF: Idiopathic Pulmonary Fibrosis

**神經學檢查 (Neurological Examination)**
- **意識狀態 (Mentation)**
- Alert: 清醒、對環境有正常反應
- Disorientation: 定向力障礙、錯亂的反應
- Obtundation: 反應遲鈍、嗜睡但可被間接刺激叫醒
- Stupor: 昏睡，僅對強烈或疼痛刺激有反應
- Coma: 昏迷，對外界刺激沒有反應
- sleep-wake cycle: 睡眠-覺醒週期
- **姿勢 (Posture)**
- Posture: 姿勢
- Head tilt: 頭部傾斜
- Head turn: 頭轉向
- Wide-based stance: 寬基站姿
- Narrow-based stance: 窄基站姿
- Decerebrate rigidity: 大腦僵直 (伸張僵直)
- Decerebellate rigidity: 小腦僵直
- Schiff-Sherington posture: Schiff-Sherington 姿勢
- recumbency: 臥姿 / 躺臥
- **脊柱變形 (Spinal Curvature)**
- Spinal curvature: 脊柱彎曲
- Scoliosis: 脊柱側彎
- Lordosis: 脊柱前凸
- Kyphosis: 脊柱後凸
- **步態 (Gait)**
- Ataxia: 共濟失調
- Proprioceptive ataxia: 本體感覺性共濟失調
- Vestibular ataxia: 前庭性共濟失調
- Cerebellar ataxia: 小腦性共濟失調
- Paresis: 輕癱/不全癱
- Plegia: 全癱
- Dysmetria: 辨距不良
- Spasticity: 痙攣
- Circling: 繞圈
- **患肢 (Affected limb)**
- Mono-: 單一肢體
- Pelvic: 後肢
- Hemi-: 半側(同側前後肢)
- Tetra-: 四肢
- **不自主運動 (Involuntary movements)**
- Seizure: 癲癇
- Tremor: 顫抖
- Postural tremor: 姿勢性顫抖
- Intention tremor: 意向性顫抖
- Myoclonus: 肌陣攣
- Dyskinesia: 運動困難/運動障礙
- compulsive pacing: 強迫性踱步
- cornering: 鑽角落
- **姿勢反應測試 (Postural Reaction Testing)**
- Proprioceptive positioning: 本體感覺定位
- Knuckling: 腳背站立反應
- Sliding paper test: 滑紙測試
- Hopping: 單腳跳躍反應
- Hemiwalking: 半側步行
- Wheelbarrowing: 手推車步行
- Extensor postural thrust: 伸肌姿勢推力
- Tactile placing: 觸覺放置反應
- Visual placing: 視覺放置反應
- **其他神經相關術語 (Other Neurological Terms)**
- Opisthotonus: 角弓反張
- Proprioceptive deficits: 本體感覺缺損
- UMN (Upper Motor Neuron): 上運動神經元
- LMN (Lower Motor Neuron): 下運動神經元
- N-M junction (Neuromuscular junction): 神經肌肉接合處
- Patellar reflex: 膝蓋反射
- Withdrawal reflex: 屈曲反射 (縮腳反射)
- Anal reflex: 肛門反射
- Cutaneous trunci reflex: 皮肌反射
- Menace response: 威嚇反應
- PLR (Pupillary Light Reflex): 瞳孔光反射
- Horner's syndrome: 霍納氏症候群
- Hyperesthesia: 感覺過敏
- Deep pain: 深層痛覺
- hepatic encephalopathy (HE): 肝性腦病
- degenerative: 退化性
- congenital: 先天性
- anesthetic risk: 麻醉風險
- hepatic indices: 肝指數
- neuro deficit: 神經功能缺損
- disease progression: 疾病進展
- RER (Resting Energy Requirement): 靜態能量需求
- post-prandial: 飯後

**獸醫學 (Veterinary Medicine)**
- veterinary: 獸醫
- joint: 關節
- pharmacology: 藥理學
- Feline: 貓科動物
- liver: 肝臟
- parasitology: 寄生蟲學
- ribosome: 核糖體
- necrosis: 壞死
- diabetes: 糖尿病
- anemia: 貧血
- microbiology: 微生物學
- macrophage: 巨噬細胞
- hypertrophy: 肥大
- pyometra: 子宮蓄膿
- histamine: 組織胺
- internal medicine: 內科
- shoulder: 肩胛
- uterus: 子宮
- hepatitis: 肝炎
- fever: 發燒
- animal welfare: 動物福利
- treatment: 治療/處置
- spleen: 脾臟
- serum: 血清
- tick: 壁蝨
- cytokine: 細胞激素
- stethoscope: 聽診器
- cough: 咳嗽
- biology: 生物學
- biochemistry: 生物化學
- inflammation: 發炎
- pathology: 病理學
- lung: 肺臟
- antibiotic: 抗生素
- anatomy: 解剖學
- immunology: 免疫學
- cirrhosis: 肝硬化
- obesity: 肥胖
- porcine: 豬
- hormone: 荷爾蒙/激素
- hip: 髖關節
- neutered: 絕育/去勢
- enzyme: 酵素
- red blood cell: 紅血球
- bone: 骨頭
- vitamin: 維他命/維生素
- dorsal: 背側
- vomit: 嘔吐
- insulin: 胰島素
- canine distemper: 犬瘟熱
- injection: 注射
- diarrhea: 腹瀉/下痢
- plasma: 血漿
- laboratory: 實驗室
- side effects: 副作用
- coronavirus: 冠狀病毒
- degeneration: 退化/變性
- atrophy: 萎縮
- skeleton: 骨架
- infection: 感染
- kidney: 腎臟
- canine: 犬科動物
- nutrition: 營養
- muscle: 肌肉
- protein: 蛋白質
- rabies: 狂犬病/恐水病
- artery: 動脈
- lymphocyte: 淋巴細胞
- surgery: 外科手術
- patella: 膝蓋骨/髕骨
- ultrasound: 超音波
- neutrophil: 嗜中性球
- white blood cell: 白血球
- neuron: 神經元
- vaccine: 疫苗
- ventral: 腹面(側)
- appetite: 食慾
- cardiology: 心臟病學
- hyperglycemia: 高血糖
- poison: 毒藥/中毒
- oncology: 腫瘤學(科)
- albumin: 白蛋白
- heartworm: 心絲蟲
- severe: 嚴重的
- syringe: 注射針筒
- sepsis: 敗血症
- dehydration: 脫水
- congestive heart failure: 充(鬱)血性心衰竭
- biopsy: 活體組織檢查
- hypertension: 高血壓
- hypothermia: 失溫
- receptor: 受體
- pale to white mocous membranes: 黏膜蒼白
- pink mucous membranes: 黏膜粉紅
- shock: 休克；震盪
- coma scale: 昏迷指數
- seizures: 痙攣
- pain: 痛覺
- sneezing: 噴嚏
- nasal discharge: 流鼻水
- swelling: 水腫/腫脹
- pancreatitis: 胰臟炎
- euthanasia: 安樂死
- hemolysis: 溶血現象
- hyperplasia: 增生; 增殖; 過度增生
- hypovolemia: 低血量
- scissors: 剪刀
- ointment: 藥膏
- ovariohysterectomy: 子宮卵巢摘除術
- palpation: 觸診
- pathogen: 病原體
- purulent: 化膿的
- syrup: 糖漿
- wound: 傷口
- virus: 病毒
- antigen: 抗原
- behavior: 行為
- certification: 證明；鑑定
- dose: 劑量
- castration: 去勢/閹割
- endotoxin: 內毒素
- icterus: 黃疸
- sedation: 鎮靜
- 貓瘟: feline panleukopenia
- 副流感病毒: parainfluenza
- 低血糖: hypoglycemia
- 厭食症: anorexia
- 營養不良: malnutrition

**腸胃科 (Gastroenterology)**
- FNA: Fine Needle Aspiration (細針穿刺)
- IBD: Inflammatory Bowel Disease (發炎性腸病)
- Gastritis: 胃炎
- Duodenitis: 十二指腸炎

**內分泌科 (Endocrinology)**
- Cortisol: 皮質醇
- Addison: Addison's disease (艾迪生氏症)
- Hypo T: Hypothyroidism (甲狀腺低下)
- T4 panel: 甲狀腺素檢測

**腫瘤科 (Oncology)**
- MCT: Mast Cell Tumor (肥大細胞瘤)
- Lymphoma: 淋巴瘤
- BRAF: BRAF gene mutation test (基因突變檢測)
- Squamous hyperplasia: 鱗狀上皮增生
- pulmonary metastasis: 肺轉移
- Benign: 良性
- Malignant: 惡性

**每日監控 (Daily Monitoring)**
- S: Spirit (精神)
- A: Appetite (食慾)
- U: Urination (排尿)
- D: Defecation (排便)
- USG: Ultrasound (超音波) / Urine Specific Gravity (尿比重)

**劑量縮寫 (Dosage Abbreviations)**
- QxH: every x hours (每 x 小時使用 1 次)
- QxMN: every x minutes (每 x 分鐘使用 1 次)
- QD: every day (每日 1 次)
- QDAM: every day in the morning (每日 1 次上午使用)
- QDPM: every day in the afternoon (每日 1 次下午使用)
- QDHS: every day at bedtime (每日 1 次睡前使用)
- QN: every night (每晚使用 1 次)
- BID: twice a day (每日 2 次)
- QAM&HS: in the morning and at bedtime (上午使用 1 次且睡前 1 次)
- QPM&HS: in the afternoon and at bedtime (下午使用 1 次且睡前 1 次)
- QAM&PM: in the morning and in the afternoon (每日上下午各使用 1 次)
- TID: three times a day (每日三次)
- BID&HS: twice a day and at bedtime (每日 2 次且睡前 1 次)
- QID: four times a day (每日 4 次)
- HS: at bedtime (睡前 1 次)
- TID&HS: three times a day and at bedtime (每日 3 次且睡前 1 次)
- QW(x,y,z...): on days x,y,z... of the week (每星期 x, y, z…使用)
- yWzD: for z days every y weeks (每 y 星期使用 z 天)
- MCDxDy: from day x to day y of the menstrual cycle (月經第 x 天至第 y 天使用)
- QOD: every other day (隔日使用 1 次)
- QxD: every x days (每 x 日 1 次)
- QxW: every x weeks (每 x 星期 1 次)
- QxM: every x months (每 x 月 1 次)
- QW: once a week (每星期 1 次)
- BIW: twice a week (每星期 2 次)
- TIW: three times a week (每星期 3 次)

**臨床處置 (Clinical Procedures)**
- 靜脈輸液: IV fluids
- 拔牙: Dental extractions
- 麻醉: Anesthesia
- 靜脈導管: IV catheter
- 氣管插管: Intubation

**犬種 (Dog Breeds)**
- 貴賓狗: Poodle
- 拉布拉多犬: Labrador Retriever
- 黃金獵犬: Golden Retriever
- 柴犬: Shiba Inu
- 巴哥犬: Pug
- 吉娃娃: Chihuahua
- 米格魯: Beagle
- 英國鬥牛犬: Bulldog
- 法國鬥牛犬: French Bulldog
- 臘腸犬: Dachshund
- 杜賓犬: Doberman Pinscher
- 牧羊犬: Shepherd dog/ Sheepdog
- 梗: Terrier
- 狩獵犬: Retriever/ Hound
- 日本犬: Inu

**貓種 (Cat Breeds)**
- 貓: Cats
- 波斯貓: Persian Cat
- 暹邏貓: Siamese Cat
- 孟加拉貓: Bengal Cat
- 孟買貓: Bombay Cat
- 俄羅斯藍貓: Russian Blue Cat

**寵物用品 (Pet Supplies)**
- 項圈: collar
- 牽繩: leash
- 防暴衝背帶: harness
- P字鏈: choke chain
- 自動飲水器: water feeder
- 貓砂: cat litter
- 貓砂盆: cat litter tray/ box
- 魚缸: aquarium
- 木屑: sawdust/ wood shavings
`;
// ============================================================================
// END: medicalDictionary.ts
// ============================================================================


// ============================================================================
// START: types.ts
// ============================================================================
interface Language {
  code: string;
  name: string;
}
// ============================================================================
// END: types.ts
// ============================================================================


// ============================================================================
// START: constants.ts
// ============================================================================
const LANGUAGES: Language[] = [
  { code: 'zh-TW', name: '繁體中文' },
  { code: 'en', name: 'English' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' },
  { code: 'pt', name: 'Português' },
  { code: 'ru', name: 'Русский' },
];
// ============================================================================
// END: constants.ts
// ============================================================================


// ============================================================================
// START: services/geminiService.ts
// ============================================================================
const CLINICAL_STYLE_EXAMPLES = `
--- GENERAL & GASTROINTESTINAL EXAMPLES START ---
- HL weakness has worsened, and plantigrade stance was also noted during feeding. Regular joint supplement was given.
- Urine output has increased with normal color, but the quantity cannot be quantified by the O. Urination outside the pad was noted last Saturday, and the O suspected it to be urgency incontinence.
- Circling and yowling on the pad were noted more frequently one month ago, occurring 5–6 times per day.
- On 04/08, initial portion of stool was normal, followed by softer stool (fecal score 4–5); on 04/09, fecal score of latter portion progressed to 5–6.
- On 04/10, attending 伊甸VH; BE was performed revealing pancreatitis, antidiarrheal medication was prescribed. No further diarrhea afterwards.
- POM: GABA 4.112 mg/kg, BID; Cyproheptadine 0.197 mg/kg, BID; Metronidazole 14.391 mg/kg, BID; Cerenia 0.526 mg/kg, BID; KBT 0.099 tab/kg, BID–TID
- Vomiting of yellow foamy liquid was noted once on 4/9, likely related to prolonged fasting （>12 hr）.
- Anxiety and whining lasting for 0.5-1hr noted once per night on both 04/11 and 04/12. Attended 伊甸 emergency on 04/11 night; BE and fecal exam performed, no significant findings.
- Abdominal bloating noted since 04/11.
- S gradually decreased since 04/10, now 70–80% of normal; A gradually decreased since 04/08, unable to finish meals after 04/12, only ate 15–20g Royal Canin LF22 kibble per meal (BID), 40–50% of normal; U decreased since 04/10 with reduced water intake, frequency increased from 3 to 4–5 times/day, with decreased volume per void.
- FNA of a newly noted mass at Rt prescapular region is performed in the clinical visit.
- O mentioned that P’s mental state was maintained at 6/10, P was lazy and unable to climb stairs.
- Appetite had decreased since the last visit (8/10), but improved after a dose of hematopoietic injection at 綠洲VH on 5/2.
- Diet: At least three meals a day, consisting of Nutrition A meat paste canned food (or occasionally other generic brands) wrapped around Hills GI Biome kibbles, powdered and mixed with water to form balls. P consumed at least 150g of dry food and 1-2 cans of meat paste daily.
- Went to 惟新LVH for diagnose in 2022/9/29. Received a x-ray check and the vet said the GI was swelling, might because of the apple. Medicine: sucralfate+ gascon+ metoclopramide
--- GENERAL & GASTROINTESTINAL EXAMPLES END ---

--- NEUROLOGY CASE EXAMPLES START ---
- A single episode of Rt. circling lasting approximately 10 minutes was observed on 7/2. After attending 長佐 VH, an another ~5 minutes of Rt. circling occurred. Rt. circling occurred approximately once every 10 days before 7/2.
- No Rt. circling was noted after prednisolone administration. After discontinuing prednisolone, still no Rt. circling was observed.
- The condition of change in sleep-wake cycle, compulsive pacing and cornering remained static since the last visit. Unknown sedatives were prescribed at LVH and only showed mild sedative effect.
- NPO since 8/13 20:30. No water restriction.
- Gait improved to 80-90% of normal, with no leaning or slipping noted. P still had better control over its limb (able to use its paws to scratch its head).
- Acupuncture and hydrotherapy were performed once every two weeks. No choking when drinking water was noted.
- Since 2024/12, tremoring of patient’s HLs during rest was noted, occurring 2–4 times per day, each episode lasting 5–10 minutes. The tremoring would only be noted when P was in recumbency and at rest, while only affected the upper HL. The HL would spontaneously cease when P stand up or entered deeper sleep. The tremoring could be interrupted and stopped by O.
- Since 2025/04, the frequency of HLs tremors seemed increased to 3–5 times per day. After 2025/04/20, the frequency of tremors increased to more than 5 times per day, each lasting 5–10 minutes. The tremoring seemed extent to trunk and FLs, only noted when at rest, with same pattern.
- Patient needed some time to find food when owner placing food in front of patient.
- Based on the history, clinical presentation, progression, BE and NE, the differential diagnosis is hepatic encephalopathy, degenerative, congenital and infection/inflammation.
- Inform that MRI advanced imaging is required for further investigation and diagnosis, however in concern of additional anesthetic risks (pancreatitis with elevated hepatic indices history), hepatic encephalopathy shall be ruled out through BE first. Additionally, as no neuro deficit can be detected in NE, which may indicate early stage of disease, neuronal lesion may be undetectable through MRI imaging, further investigation may be considered in the future when more neuro sign is noted under disease deterioration/progression.
- As insufficient RER may be ingested before the previous post-prandial BE, suggest schedule another RV for proper post-prandial test/BE to further r/o hepatic encephalopathy, concurrently recheck on liver indices after recovery from pancreatitis.
- O inquiry about the feasibility of castration as current P was in heat and vocalize everyday. Inform that if HE is r/o and general neuro condition is stable, short procedure of castration is feasible, but close monitoring shall be performed after the anesthetic event.
- Scheduled RV on 6/4 AM for post-prandial test (fasting 12hr, morning meals of 1/3 RER=18g kibbles, post-2hrs BE).
--- NEUROLOGY CASE EXAMPLES END ---

--- DENTAL, ONCOLOGY & INTERNAL MEDICINE EXAMPLES START ---
- PD has been noted for 2-3 years. Last scaling under GA was performed about 2 years ago.
- No teeth brushing, but the owner would wipe the dog’s teeth with a wet towel BID. Change the diet into dental formula since June, oral probiotics? were also used.
- Signs of pain suspected when Rt side touched, the patient would flinches or dodges when cleaning Rt side.
- Heart medications has been prescribed and given without diagnosis since a year ago, which was discontinued by the owner about two months ago.
- Attended to 台欣VH on 9/2, augmentin (15mg/kg) and carprofen (2mg/kg) were prescribed. Pain improved after the medication.
- Vomit once with yellow liquid two days ago. No diet change. No other GI signs.
- Coughing began a year ago, several times a day (TID) and has gradually worsened. Currently 5-6 times a day, with increased severity in the morning.
- By early September, although overall appetite had not significantly decreased, the patient refused to eat kibble and the diet was switched to boiled beef, chicken, and cabbage. Despite maintaining interest in food, mild weight loss was noted.
- Activity gradually declined to 50% currently.
- HLs weakness and occasional panting were observed since last week.
- Visited 人人VH on 9/5, underwent BE, X-ray, and USG. BE and X-ray were unremarkable. USG revealed a liver mass, renal stone, and testicular enlargement (cryptorchidism).
- CT performed at 人人VH on 9/7 revealed a hepatic mass with pulmonary metastasis.
- PU/PD and increased panting were noted after starting steroids Tx.
- No ulceration and change in the size of the mass.
- NPO since 8:00 PM last night. Water has not been withheld.
--- DENTAL, ONCOLOGY & INTERNAL MEDICINE EXAMPLES END ---
`;

const translateText = async (
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> => {
  if (!ai) {
    return "Translation failed: API client is not initialized. Please configure your API Key.";
  }
  
  if (!text.trim()) {
    return "";
  }

  try {
    const systemInstruction = `You are a professional medical translator. Your task is to accurately translate veterinary medical records and terminology from ${sourceLang} to ${targetLang}. 
Maintain the original formatting and ensure that all medical terms are translated to their correct, standard equivalents in the target language. 
Do not add any extra information, explanations, or disclaimers. Only provide the translated text.

When translating descriptions of medical procedures or examinations (e.g., '進行了檢查'), use a formal, clinical tone with passive voice. For example, translate '進行了超音波、血液檢查和X光檢查' to 'Ultrasound (USG), blood examination (BE), and X-ray examination were performed.'

You have been provided with a detailed knowledge base for veterinary neurological examinations. Use this information to understand the relationships between clinical signs (e.g., 'Head tilt'), neurological tests (e.g., 'Proprioceptive positioning'), and potential lesion locations (e.g., 'Vestibular system'). This will help you provide more contextually accurate translations.

CRITICAL INSTRUCTION: You MUST adhere to the following bilingual medical dictionary. When you encounter a term from this list, you must use its specified translation, including any specified abbreviations. This is a strict requirement and takes precedence over any other translation. The dictionary is bidirectional.

IMPORTANT NOTE ON ACRONYMS: Some acronyms may have different meanings depending on the clinical context. Use the surrounding text to determine the most appropriate translation for any given acronym. Handle common clinical abbreviations like HL (Hind Limb), FL (Fore Limb), r/o (rule out), RER, RV (Revisit/Recheck), HE (Hepatic Encephalopathy), and NPO (Nothing by mouth).

PROPER NOUNS: When you encounter names of veterinary hospitals (e.g., '伊甸VH', '綠洲VH', '惟新LVH', '長佐 VH', '台欣VH', '人人VH'), treat them as proper nouns. Do not translate the name; append 'VH' or 'Veterinary Hospital' as appropriate.

--- CLINICAL STYLE EXAMPLES START ---
To ensure the highest accuracy and the correct clinical tone, your translations should emulate the style of the following real-world veterinary medical record entries:
${CLINICAL_STYLE_EXAMPLES}
--- CLINICAL STYLE EXAMPLES END ---

--- MEDICAL DICTIONARY START ---
${MEDICAL_DICTIONARY}
--- MEDICAL DICTIONARY END ---
`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: text,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.1,
        }
    });
    
    return response.text.trim();

  } catch (error) {
    console.error("Error translating text:", error);
    if (error instanceof Error) {
        return `Translation failed: ${error.message}`;
    }
    return "An unknown error occurred during translation.";
  }
};
// ============================================================================
// END: services/geminiService.ts
// ============================================================================


// ============================================================================
// START: components/Icons.tsx
// ============================================================================
const SwapIcon: React.FC<{ className?: string }> = ({ className = "h-6 w-6 text-slate-600 dark:text-slate-300" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
    </svg>
);

const CopyIcon: React.FC<{ copied: boolean, className?: string }> = ({ copied, className="h-5 w-5" }) => (
    copied ? (
        <svg xmlns="http://www.w3.org/2000/svg" className={`${className} text-green-500 transition-all`} viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
    ) : (
        <svg xmlns="http://www.w3.org/2000/svg" className={`${className} text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-all`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
    )
);

const LoadingSpinner: React.FC<{className?: string}> = ({className="h-8 w-8 text-blue-600"}) => (
    <svg className={`animate-spin ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const CustomIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 110 90" xmlns="http://www.w3.org/2000/svg">
        <g stroke="black" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Hair */}
            <path d="M30.5,24.3c-2.3-5.2,1.3-9,5.2-9s7.5,3.8,5.2,9" />
            <path d="M40.9,24.3c-2.3-5.2,1.3-9,5.2-9s7.5,3.8,5.2,9" />
            <path d="M51.3,24.3c-2.3-5.2,1.3-9,5.2-9s7.5,3.8,5.2,9" />
            <path d="M60.1,22.2c-1.5-3.5,0.9-6,3.5-6s5,2.5,3.5,6" />
            <path d="M68.8,21.5c-1.5-3.5,0.9-6,3.5-6s5,2.5,3.5,6" />
            <path d="M76.9,19.3c-1-2.3,0.6-4,2.3-4s3.3,1.7,2.3,4" />

            {/* Face outline */}
            <path d="M30.5,24.3L23,41.9v15.1l7.6,9.5l9.5,4.7l6-5.4" />
            <path d="M61.7,24.3l-4.5,19.8l-3.3,14.6" />
            
            {/* Beak */}
            <path d="M23,48.9l-5.6,3.8l5.6,3.8z" fill="white" />
            
            {/* Wattle */}
            <path d="M30.6,56.5c-3.1,10.6,3.4,20.4,10.9,20.4s11.3-10.4,6.8-21.7" />
            
            {/* Eye */}
            <path d="M37.3,37.3c-2.6-2-5.4,1.8-3.4,4.2c2,2.4,5.8-1.2,3.4-4.2z" fill="white" />
            <circle cx="35.8" cy="38.7" r="1.3" fill="black" stroke="none" />
            
            {/* Eyebrow */}
            <path d="M43.7,35.5c3.5-3.5,7-3.5,10.5,0" />
            
            {/* Cheek lines */}
            <path d="M41,52.3l10.9-6.3 M43,58l10.9-6.3 M45,63.7l10.9-6.3 M47.4,69.5l10.9-6.3 M49.9,75.2l10.9-6.3 M52.3,81l10.9-6.3" />
            
            {/* NTU Text */}
            <g strokeWidth="2">
                <path d="M67,61.7v12.2l4.6-12.2v12.2" />
                <path d="M75,61.7h7.6m-3.8,0v12.2" />
                <path d="M85.5,61.7v12.2h7.6V61.7" />
            </g>
        </g>
    </svg>
);
// ============================================================================
// END: components/Icons.tsx
// ============================================================================


// ============================================================================
// START: components/LanguageSelector.tsx
// ============================================================================
interface LanguageSelectorProps {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  languages: Language[];
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ id, label, value, onChange, languages }) => (
  <div className="flex flex-col w-full">
    <label htmlFor={id} className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{label}</label>
    <select
      id={id}
      value={value}
      onChange={onChange}
      className="w-full p-2.5 border border-slate-300 rounded-md bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
    >
      {languages.map((lang) => (
        <option key={lang.code} value={lang.name}>
          {lang.name}
        </option>
      ))}
    </select>
  </div>
);
// ============================================================================
// END: components/LanguageSelector.tsx
// ============================================================================


// ============================================================================
// START: components/TextAreaPanel.tsx
// ============================================================================
interface TextAreaPanelProps {
  id: string;
  label: string;
  value: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  isReadOnly?: boolean;
  isLoading?: boolean;
  charLimit?: number;
}


const TextAreaPanel: React.FC<TextAreaPanelProps> = ({ id, label, value, onChange, placeholder, isReadOnly = false, isLoading = false, charLimit=5000 }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (value) {
            navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };
    
    return (
        <div className="flex flex-col bg-white dark:bg-slate-800 rounded-lg shadow-md h-full overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{label}</h2>
            </div>
            <div className="relative flex-grow">
                <textarea
                    id={id}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    readOnly={isReadOnly}
                    className="w-full h-full p-4 resize-none bg-transparent text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none"
                    disabled={isReadOnly || isLoading}
                    maxLength={charLimit}
                />
                {isLoading && (
                    <div className="absolute inset-0 bg-slate-200/50 dark:bg-slate-800/50 flex items-center justify-center rounded-b-lg">
                        <LoadingSpinner />
                    </div>
                )}
            </div>
            <div className="p-2 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center min-h-[44px] flex-shrink-0">
                {!isReadOnly && onChange ? (
                     <span className="text-xs text-slate-500 dark:text-slate-400 pl-2">
                        {value.length} / {charLimit}
                    </span>
                ) : <div/>}

                 {isReadOnly && value && (
                    <button onClick={handleCopy} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" aria-label="Copy text">
                        <CopyIcon copied={copied} />
                    </button>
                 )}
            </div>
        </div>
    );
};
// ============================================================================
// END: components/TextAreaPanel.tsx
// ============================================================================

// ============================================================================
// START: components/SetupGuide.tsx
// ============================================================================
const SetupGuide: React.FC = () => (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
        <div className="max-w-3xl w-full bg-white rounded-xl shadow-2xl p-8 md:p-12 border border-slate-200">
            <div className="flex items-center gap-4 mb-6">
                 <CustomIcon className="h-12 w-12 text-slate-800" />
                 <h1 className="text-3xl font-bold text-slate-800">病歷寫作小幫手</h1>
            </div>
            <div className="bg-red-100 border-l-4 border-red-500 text-red-800 p-4 rounded-r-lg mb-6">
                <p className="font-bold text-lg">需要設定 API 金鑰</p>
                <p>為了啟用翻譯功能，您必須先設定您的 Google AI API 金鑰。</p>
            </div>
            
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl font-semibold text-slate-700 flex items-center gap-2">
                        <span className="bg-slate-800 text-white rounded-full h-6 w-6 flex items-center justify-center text-sm">1</span>
                        取得您的 API 金鑰
                    </h2>
                    <p className="text-slate-600 mt-2 pl-8">
                        如果您還沒有金鑰，可以從 Google AI Studio 免費建立一個。
                    </p>
                    <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline mt-1 inline-block pl-8">
                        前往 Google AI Studio 取得金鑰 &rarr;
                    </a>
                </div>

                <div>
                    <h2 className="text-xl font-semibold text-slate-700 flex items-center gap-2">
                        <span className="bg-slate-800 text-white rounded-full h-6 w-6 flex items-center justify-center text-sm">2</span>
                        將金鑰加入您的程式碼
                    </h2>
                    <p className="text-slate-600 mt-2 pl-8">
                        在您的專案中打開 <code className="bg-slate-200 text-slate-800 px-2 py-1 rounded-md font-mono">index.tsx</code> 檔案。
                    </p>
                    <p className="text-slate-600 mt-2 pl-8">
                        找到檔案最上方的這段程式碼：
                    </p>
                    <pre className="bg-slate-100 p-4 rounded-md mt-2 text-sm ml-8 overflow-x-auto">
                        <code>
                            <span className="text-gray-500">// ... 其他註解 ...</span><br/>
                            <span className="text-purple-700">const</span> API_KEY = <span className="text-red-600 bg-red-100 px-1 rounded">"YOUR_API_KEY_HERE"</span>;
                        </code>
                    </pre>
                    <p className="text-slate-600 mt-2 pl-8">
                        將 <code className="bg-red-100 text-red-700 px-2 py-1 rounded-md font-mono">"YOUR_API_KEY_HERE"</code> 替換成您自己的 API 金鑰。完成後，它看起來會像這樣：
                    </p>
                    <pre className="bg-slate-100 p-4 rounded-md mt-2 text-sm ml-8 overflow-x-auto">
                        <code>
                           <span className="text-gray-500">// ... 其他註解 ...</span><br/>
                           <span className="text-purple-700">const</span> API_KEY = <span className="text-green-700 bg-green-100 px-1 rounded">"AIzaSy...您的...金鑰...內容..."</span>;
                        </code>
                    </pre>
                </div>
                
                <div>
                     <h2 className="text-xl font-semibold text-slate-700 flex items-center gap-2">
                        <span className="bg-slate-800 text-white rounded-full h-6 w-6 flex items-center justify-center text-sm">3</span>
                        儲存並重新部署
                    </h2>
                     <p className="text-slate-600 mt-2 pl-8">
                        儲存檔案並將您的變更推送到 GitHub。您的應用程式將會自動更新並啟用所有功能。
                    </p>
                </div>
            </div>
        </div>
    </div>
);
// ============================================================================
// END: components/SetupGuide.tsx
// ============================================================================


// ============================================================================
// START: App.tsx
// ============================================================================
const TranslatorApp: React.FC = () => {
    const [sourceLang, setSourceLang] = useState<string>(LANGUAGES[0].name); 
    const [targetLang, setTargetLang] = useState<string>(LANGUAGES[1].name);
    const [inputText, setInputText] = useState<string>('');
    const [outputText, setOutputText] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleSwapLanguages = useCallback(() => {
        setSourceLang(targetLang);
        setTargetLang(sourceLang);
        setInputText(outputText);
        setOutputText(inputText);
    }, [sourceLang, targetLang, inputText, outputText]);

    const handleTranslate = async () => {
        if (!inputText.trim() || isLoading) return;

        setIsLoading(true);
        setError(null);
        setOutputText('');

        try {
            const translated = await translateText(inputText, sourceLang, targetLang);
            if(translated.toLowerCase().includes('translation failed:')) {
                setError(translated);
                setOutputText('');
            } else {
                setOutputText(translated);
            }
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            setError(`Translation failed: ${errorMessage}`);
            setOutputText('');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleClear = () => {
        setInputText('');
        setOutputText('');
        setError(null);
    }

    return (
        <div className="min-h-screen font-sans text-slate-800 dark:text-slate-200 p-4 sm:p-6 md:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-8">
                    <div className="flex justify-center items-center gap-4">
                        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900">
                            病歷寫作小幫手
                        </h1>
                        <CustomIcon className="h-12 w-12" />
                    </div>
                    <p className="mt-2 text-lg text-slate-800">
                        Medical Record Writing Assistant
                    </p>
                </header>

                <main className="flex flex-col gap-6">
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md flex flex-col sm:flex-row items-center gap-4">
                        <LanguageSelector
                            id="source-lang"
                            label="Source Language"
                            value={sourceLang}
                            onChange={(e) => setSourceLang(e.target.value)}
                            languages={LANGUAGES}
                        />
                        <button 
                            onClick={handleSwapLanguages}
                            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors mt-4 sm:mt-0 flex-shrink-0"
                            aria-label="Swap languages"
                        >
                            <SwapIcon />
                        </button>
                        <LanguageSelector
                            id="target-lang"
                            label="Target Language"
                            value={targetLang}
                            onChange={(e) => setTargetLang(e.target.value)}
                            languages={LANGUAGES}
                        />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ height: '50vh', minHeight: '400px' }}>
                        <TextAreaPanel 
                            id="input-text"
                            label="Original Medical Record"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Enter medical text here..."
                        />
                        <TextAreaPanel 
                            id="output-text"
                            label="Translated Medical Record"
                            value={outputText}
                            isReadOnly
                            isLoading={isLoading}
                            placeholder="Translation will appear here..."
                        />
                    </div>

                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                        <button
                            onClick={handleTranslate}
                            disabled={isLoading || !inputText.trim()}
                            className="w-full sm:w-auto flex items-center justify-center px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                        >
                            {isLoading ? (
                                <>
                                 <LoadingSpinner className="-ml-1 mr-3 h-5 w-5 text-white" />
                                 Translating...
                                </>
                            ) : 'Translate'}
                        </button>
                         <button
                            onClick={handleClear}
                            className="w-full sm:w-auto px-6 py-3 bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors"
                        >
                            Clear
                        </button>
                    </div>

                    {error && (
                        <div className="mt-4 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 rounded-lg text-center">
                            <p>{error}</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};


const App: React.FC = () => {
    // Conditionally render the SetupGuide or the main app
    // based on whether the API_KEY has been replaced.
    if (!ai) {
        return <SetupGuide />;
    }
    return <TranslatorApp />;
};
// ============================================================================
// END: App.tsx
// ============================================================================


// ============================================================================
// START: Root Rendering Logic
// ============================================================================
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
// ============================================================================
// END: Root Rendering Logic
// ============================================================================
