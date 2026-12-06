export const workbookLanguages = [
  ["ar", "عربي فقط"], ["en", "English only"], ["fr", "Français uniquement"],
  ["ar-en", "عربي + English"], ["ar-fr", "عربي + Français"],
];

export const logCatalog = [
  ["CPC", ["لوج إذن صب الخرسانة", "Concrete Pour Clearance Log", "Registre des autorisations de coulage"], ["تابع مواعيد الصب ومراجع الفحوصات وقرار الاستشاري وروابط الإرسال والرد.", "Track planned and actual pours, inspection references, decisions and correspondence links.", "Suivez les dates de coulage, les références d’inspection et les décisions."]],
  ["IR", ["طلبات فحص الأعمال", "Inspection Requests", "Demandes d’inspection"], ["تابع مواعيد فحص الأعمال ونتائجها وإعادة الفحص.", "Track work inspections, results and reinspections.", "Suivez les inspections, leurs résultats et les nouvelles inspections."]],
  ["MIR", ["فحص المواد الواردة", "Material Inspection Requests", "Contrôles des matériaux livrés"], ["سجّل الكميات الموردة ودفعات المواد ونتائج الفحص.", "Log deliveries, quantities, material batches and inspection results.", "Consignez les livraisons, quantités, lots et résultats de contrôle."]],
  ["SD", ["المخططات التنفيذية", "Shop Drawings", "Plans d’exécution"], ["تابع أرقام اللوحات والمراجعات والقرارات.", "Track drawing numbers, revisions and review decisions.", "Suivez les numéros de plan, révisions et décisions."]],
  ["DS", ["تقديم المستندات والتقارير", "Document Submittals", "Soumissions de documents"], ["سجّل التقارير والمستندات الفنية واعتماداتها.", "Register reports and technical documents through review.", "Consignez les rapports et documents techniques jusqu’à leur validation."]],
  ["MS", ["تقديم واعتماد المواد", "Material Submittals", "Soumissions de matériaux"], ["تابع اعتماد المواد والعينات ومراجع الموردين.", "Follow material and sample approvals with supplier references.", "Suivez les agréments des matériaux et échantillons et les références fournisseurs."]],
  ["LETR-IN", ["الخطابات الواردة", "Incoming Correspondence", "Courriers entrants"], ["سجّل الاستلام ومواعيد الرد واربط الخطاب بالرد الصادر.", "Record receipt and response dates and link outgoing replies.", "Enregistrez les réceptions, échéances et réponses sortantes."]],
  ["LETR-OUT", ["الخطابات الصادرة", "Outgoing Correspondence", "Courriers sortants"], ["تابع الإرسال وانتظار الرد واربط الخطابات الواردة.", "Track dispatches, replies and linked incoming letters.", "Suivez les envois, les réponses et les courriers entrants associés."]],
  ["RFI", ["الاستفسارات الفنية", "Requests for Information", "Demandes d’information"], ["تابع الأسئلة المفتوحة والاستفسارات اللي التنفيذ متوقف عليها.", "Follow open questions and requests that block work.", "Suivez les questions ouvertes et les demandes qui bloquent les travaux."]],
  ["NCR", ["حالات عدم المطابقة", "Nonconformance Reports", "Rapports de non-conformité"], ["تابع الإجراءات التصحيحية والتحقق والإغلاق.", "Track corrective actions, verification and closure.", "Suivez les actions correctives, la vérification et la clôture."]],
  ["VAR", ["اعتماد الموردين", "Vendor Approvals", "Agréments fournisseurs"], ["تابع تأهيل الموردين والاعتمادات ومواعيد الانتهاء.", "Track vendor qualification, approvals and expiries.", "Suivez la qualification, les agréments et les échéances des fournisseurs."]],
];


export const translations = {
  ar: {
    home:"الرئيسية", title:"لوجات المشاريع", intro:"قوالب Excel جاهزة لمتابعة التقديمات والفحوصات والمراسلات. اختار لغة الملف، ونزّل اللوج اللي تحتاجه أو الباكدج كاملة.",
    label:"لغة ملف Excel", bundle:"تحميل الباكدج الكاملة", bundleNote:"ZIP فيه اللوجات العشرة والملف المجمّع. لوج إذن الصب متاح منفصل تحت.", download:"تحميل Excel", guide:"طريقة الاستخدام", catalog:"قوالب اللوجات",
    preview:"معاينة تصميم لوج الفحص والداشبورد", requirements:"Excel (.xlsx). معادلات بدون VBA. تحميل مباشر.",

    steps:[
      ["١. اختار اللغة ونزّل الملف","زر التحميل ينزّل الملف مباشرة. فك ضغط الباكدج لو حمّلت ZIP، وافتح ملف Excel المناسب."],
      ["٢. اكتب بيانات المشروع","افتح شيت بيانات المشروع واملأ الاسم والكود وأسماء الجهات. امسح اسم نسق من خانة العلامة لو مش محتاجه، وحط شعارك في المساحة المخصصة."],
      ["٣. سجّل البند في تخصصه","اختار شيت التخصص. اكتب الرقم والإصدار والعنوان والتاريخ. عند إعادة التقديم، سجّل نفس الرقم بإصدار جديد في صف مستقل."],
      ["٤. اربط المراسلات وتابع الحالة","أضف رابط الملف ورابط الإرسال أو الاستلام ورابط الرد عند وصوله. استخدم فلتر الفترة والتخصص في داشبورد اللوج."]
    ],
  },
  en: {
    home:"Home", title:"Project logs", intro:"Excel templates for tracking submittals, inspections and correspondence. Pick a workbook language and download one register or the full pack.",
    label:"Excel workbook language", bundle:"Download the full pack", bundleNote:"ZIP with ten individual logs and the combined workbook. Download the pour clearance log separately below.", download:"Download Excel", guide:"How to use the logs", catalog:"Register templates",
    preview:"Design preview of the inspection register and dashboard", requirements:"Excel (.xlsx). Formulas without VBA. Direct downloads.",

    steps:[
      ["1. Choose a language and download","Download the workbook directly. If you choose the full pack, extract the ZIP and open the relevant workbook."],
      ["2. Set up your project","On Project Settings, enter the project name, code and parties. Clear the header brand field to remove NASQ, and use the marked area for your logo."],
      ["3. Log the item under its discipline","Open the discipline tab and fill in the reference, revision, title and date. Add a new row with the same reference and a new revision for resubmissions."],
      ["4. Link correspondence and follow the status","Add document, submission or receipt, and response links as they become available. Filter the dashboard by date and discipline."]
    ],
  },
  fr: {
    home:"Accueil", title:"Registres de projet", intro:"Des modèles Excel pour suivre les soumissions, les inspections et les courriers. Choisissez la langue du classeur, puis téléchargez un registre ou le pack complet.",
    label:"Langue du fichier Excel", bundle:"Télécharger le pack complet", bundleNote:"ZIP avec dix registres individuels et le classeur consolidé. Le registre de coulage est disponible séparément.", download:"Télécharger Excel", guide:"Mode d’emploi", catalog:"Modèles de registres",
    preview:"Aperçu du registre d’inspection et du tableau de bord", requirements:"Excel (.xlsx). Formules sans VBA. Téléchargement direct.",

    steps:[
      ["1. Choisir la langue et télécharger","Téléchargez directement le classeur. Pour le pack complet, extrayez l’archive ZIP et ouvrez le classeur souhaité."],
      ["2. Renseigner le projet","Dans Paramètres projet, renseignez le nom, le code et les intervenants. Effacez le champ de marque pour retirer NASQ et utilisez la zone prévue pour votre logo."],
      ["3. Saisir dans la discipline concernée","Ouvrez l’onglet de la discipline et renseignez la référence, la révision, le titre et la date. Lors d’une nouvelle soumission, ajoutez une ligne avec la même référence et une nouvelle révision."],
      ["4. Lier les courriers et suivre le statut","Ajoutez les liens du document, de l’envoi ou de la réception, puis de la réponse. Filtrez le tableau de bord par date et discipline."]
    ],
  },
};
