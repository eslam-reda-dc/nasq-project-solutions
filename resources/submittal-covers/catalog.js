const parse = text => Object.fromEntries(text.trim().split('\n').map(line => {
  const [key,...words] = line.split('|');
  return [key,words];
}));
export const labels = parse(`
from|من|From|De
to|إلى|To|À
attention|عناية|Attention|À l’attention de
letterRef|رقم المرجع|Reference No.|N° de référence
issueDate|التاريخ|Date|Date
letterhead|الترويسة|Letterhead|En-tête
letterLogo|شعار الجهة المصدرة|Sender’s logo|Logo de l’expéditeur
greeting|التحية|Salutation|Formule d’appel
closing|الخاتمة|Closing|Formule de politesse
position|الصفة الوظيفية|Position|Fonction
cc|نسخة إلى|Cc|Copie à
issueNcr|إصدار الاستشاري|Consultant issuance|Émission par le maître d’œuvre
receiveMain|استلام المقاول|Contractor receipt|Réception par l’entreprise
contractorReply|رد المقاول|Contractor response|Réponse de l’entreprise
correction|التصحيح الفوري للحالة|Immediate correction|Correction immédiate
responsible|المسؤول عن التنفيذ|Action owner|Responsable de l’action
verifyNcr|تحقق الاستشاري|Consultant verification|Vérification par le maître d’œuvre
closeDate|تاريخ الإغلاق|Closeout date|Date de clôture
responseOn|تاريخ الرد|Response date|Date de réponse
openNcr|مفتوح|Open|Ouvert
followNcr|مطلوب استكمال|Further action required|Complément requis
closedNcr|مغلق|Closed|Clôturé
rfiRequest|طلب الاستفسار الفني|Technical inquiry|Demande d’information technique
issueBy|اسم مُصدر التقرير|Issued by|Émis par
receiveBy|اسم مستلم التقرير|Received by|Reçu par
replyBy|اسم مقدم رد المقاول|Contractor representative|Représentant de l’entreprise
verifier|اسم مهندس الاستشاري|Consultant engineer|Ingénieur du maître d’œuvre
replyFiles|مرفقات الرد|Response attachments|Pièces jointes de la réponse
signer|اسم الموقّع|Signatory name|Nom du signataire
project|اسم المشروع|Project name|Nom du projet
projectCode|كود المشروع|Project code|Code du projet
owner|المالك|Owner|Maître d’ouvrage
consultant|الاستشاري|Consultant|Maître d’œuvre
main|المقاول الرئيسي|Main Contractor|Entreprise principale
sub|مقاول الباطن|Subcontractor|Sous-traitant
issuer|الجهة المصدرة|Issuer|Émetteur
ref|رقم المستند|Document No.|N° du document
rev|الإصدار|Revision|Révision
date|تاريخ التقديم|Submission date|Date de soumission
received|تاريخ الاستلام|Receipt date|Date de réception
cref|مرجع الاستشاري|Consultant reference|Référence du maître d’œuvre
sref|مرجع مقاول الباطن|Subcontractor reference|Référence du sous-traitant
subdate|تاريخ استلام تقديم الباطن|Subcontractor submission received|Réception de la soumission du sous-traitant
discipline|التخصص / نوع الأعمال|Discipline / Work type|Discipline / Type de travaux
details|بيانات المستند|Document details|Détails du document
subject|الموضوع|Subject|Objet
description|وصف الأعمال|Work description|Description des travaux
building|المبنى / الدور / المنطقة|Building / Floor / Area|Bâtiment / Étage / Zone
area|الموقع والمحاور|Location / Grid|Emplacement / Axes
drawing|مرجع اللوحة|Drawing reference|Référence du plan
itp|مرجع خطة الفحص|ITP reference|Référence du plan de contrôle
inspection|موعد الفحص المطلوب|Requested inspection date and time|Date et heure du contrôle demandé
actualInspection|موعد الفحص الفعلي|Actual inspection date and time|Date et heure réelle du contrôle
material|اسم المادة|Material name|Nom du matériau
supplier|المورد|Supplier|Fournisseur
manufacturer|المصنع|Manufacturer|Fabricant
materials|جدول المواد الواردة|Delivered materials|Matériaux livrés
invoice|رقم الفاتورة|Invoice No.|N° de facture
deliveryNote|رقم إذن التوريد|Delivery note No.|N° du bon de livraison
itemQuantity|الكمية|Quantity|Quantité
unit|الوحدة|Unit|Unité
batchNo|رقم الدفعة|Batch No.|N° de lot
addMaterial|إضافة خامة|Add material|Ajouter un matériau
removeMaterial|حذف آخر خامة|Remove last material|Retirer le dernier matériau
materialLimit|وصلت للحد الأقصى من صفوف المواد. أرفق كشفًا إضافيًا إذا احتجت.|Material row limit reached. Attach a separate schedule if needed.|Nombre maximal de lignes atteint. Joignez une liste complémentaire si nécessaire.
ncrStatus|حالة التقرير|Report status|Statut du rapport
quantity|الكمية والوحدة|Quantity and unit|Quantité et unité
delivery|تاريخ التوريد|Delivery date|Date de livraison
ticket|إذن التوريد / رقم الدفعة|Delivery note / batch|Bon de livraison / lot
storage|موقع التخزين|Storage location|Lieu de stockage
approval|مرجع اعتماد المادة|Material approval reference|Référence d’agrément du matériau
previous|مرجع التقديم السابق|Previous submittal reference|Référence de la soumission précédente
drawingNo|رقم اللوحة|Drawing No.|N° du plan
drawingTitle|عنوان اللوحة|Drawing title|Titre du plan
reference|المرجع|Reference|Référence
serial|م|No.|N°
approvalCode|كود اعتماد الاستشاري|Consultant approval code|Code de décision du maître d’œuvre
schedules|جدول المخططات|Drawing schedule|Liste des plans
title|عنوان المستند|Document title|Titre du document
summary|ملخص التقديم|Submittal summary|Résumé de la soumission
spec|مرجع المواصفة|Specification reference|Référence de la spécification
model|الموديل / بلد المنشأ|Model / country of origin|Modèle / pays d’origine
usage|الاستخدام بالمشروع|Project application|Utilisation sur le projet
deviation|الاختلاف عن المواصفة|Specification deviations|Écarts aux spécifications
vendorRef|مرجع اعتماد المورد|Vendor approval reference|Référence d’agrément fournisseur
vendor|اسم المورد المطلوب اعتماده|Vendor name|Nom du fournisseur
contacts|بيانات الاتصال|Contact details|Coordonnées
scope|نطاق التوريد|Scope of supply|Périmètre de fourniture
qual|مراجع مستندات التأهيل والصلاحية|Qualification references and validity|Références et validité des qualifications
sender|الجهة المرسلة|Sender|Expéditeur
recipient|المرسل إليه|Recipient|Destinataire
original|رقم الخطاب الأصلي|Original letter number|N° du courrier d’origine
originalDate|تاريخ الخطاب الأصلي|Original letter date|Date du courrier d’origine
dispatch|تاريخ ومرجع الإرسال|Dispatch date and reference|Date et référence d’envoi
routeTo|الجهة المحال إليها|Assigned to|Destinataire interne
action|الإجراء المطلوب|Required action|Action requise
due|الموعد المطلوب|Due date|Échéance
reply|رقم الرد وتاريخه|Reply number and date|N° et date de réponse
body|نص الخطاب|Letter body|Corps du courrier
phone|هاتف الشركة|Company phone|Téléphone de l’entreprise
address|عنوان الشركة|Company address|Adresse de l’entreprise
email|البريد الإلكتروني للشركة|Company email|Courriel de l’entreprise
companyAr|اسم الشركة بالعربي|Company name in Arabic|Nom de l’entreprise en arabe
companyEn|اسم الشركة بالإنجليزي|Company name in English|Nom de l’entreprise en anglais
question|الاستفسار الفني|Technical query|Question technique
proposal|الحل المقترح|Proposed solution|Solution proposée
impact|أثر الاستفسار على الأعمال|Impact on works|Incidence sur les travaux
requirement|مرجع المتطلب|Requirement reference|Référence de l’exigence
observed|تاريخ الرصد|Observation date|Date de constat
finding|وصف عدم المطابقة|Nonconformance description|Description de la non-conformité
cause|السبب الجذري|Root cause|Cause racine
corrective|الإجراء التصحيحي|Corrective action|Action corrective
verification|التحقق والإغلاق|Verification and closeout|Vérification et clôture
element|العنصر الإنشائي|Structural element|Élément de structure
planned|تاريخ ووقت الصب المخطط|Planned pour date and time|Date et heure prévues du coulage
actual|تاريخ ووقت الصب الفعلي|Actual pour date and time|Date et heure réelles du coulage
grade|درجة الخرسانة|Concrete grade|Classe de béton
volume|الكمية بالمتر المكعب|Volume in m³|Volume en m³
rebar|التسليح|Reinforcement|Armatures
formwork|الشدات|Formwork|Coffrage
embedded|المدفونات|Embedded items|Éléments incorporés
checks|فحوصات ما قبل الصب / مراجع طلبات الفحص|Pre-pour checks / inspection references|Contrôles avant coulage / références
signoff|مراجعة وتوقيعات التخصصات قبل الصب|Pre-pour discipline sign-off|Visas par discipline avant coulage
result|نتيجة المراجعة|Review outcome|Résultat du contrôle
decision|قرار الاستشاري الفني|Consultant technical decision|Décision technique du maître d’œuvre
clear|مصرح بالصب|Cleared to pour|Coulage autorisé
hold|معلق|On hold|En attente
notClear|غير مصرح بالصب|Not cleared|Coulage non autorisé
remarks|ملاحظات الاستشاري|Consultant comments|Observations du maître d’œuvre
response|رد الاستشاري|Consultant response|Réponse du maître d’œuvre
responseDate|تاريخ ووقت القرار|Decision date and time|Date et heure de décision
codebook|أكواد الرد حسب المشروع|Project response codes|Codes de réponse du projet
attachments|المرفقات|Attachments|Pièces jointes
files|أسماء المرفقات ومراجعها|Attachment names and references|Noms et références des pièces jointes
stage|المرحلة|Stage|Étape
signature|التوقيع|Signature|Signature
stamp|الختم|Stamp|Cachet
person|اسم المسؤول|Name|Nom
dates|التاريخ والوقت / المرجع|Date and time / reference|Date et heure / référence
submitSub|تقديم مقاول الباطن|Subcontractor submission|Soumission du sous-traitant
submitMain|إرسال المقاول الرئيسي|Main contractor dispatch|Envoi de l’entreprise principale
receiveConsultant|استلام الاستشاري|Consultant receipt|Réception du maître d’œuvre
receiveOwner|استلام المالك|Owner receipt|Réception du maître d’ouvrage
intake|استلام وقيد الخطاب|Receipt and registration|Réception et enregistrement
routing|التقديم والاستلام|Submission and receipt|Soumission et réception
empty|اختياري|Optional|Facultatif
sendLink|رابط الإرسال|Send link|Lien d’envoi
replyLink|رابط الرد|Reply link|Lien de réponse
status|حالة الطلب|Request status|Statut de la demande
pending|بانتظار الرد|Awaiting response|En attente de réponse
register|لوج إذن صب الخرسانة|Concrete pour clearance log|Registre des autorisations de coulage
dashboard|ملخص قرارات الصب|Pour decision summary|Synthèse des décisions de coulage
total|إجمالي الطلبات|Total requests|Total des demandes
accepted|مقبول|Accepted|Accepté
observations|ملاحظات|Comments|Observations
na|لا ينطبق|Not applicable|Sans objet
`);
export const discipline = parse(`
ST|إنشائي|Structural|Structure
AR|معماري|Architectural|Architecture
SV|مساحة|Surveying|Topographie
EL|كهرباء|Electrical|Électricité
ME|ميكانيكا|Mechanical|Mécanique
GN|عام / أخرى|General / Other|Général / Autre
`);
export const choices = parse(`
initial|تقديم أول|Initial submission|Première soumission
resubmit|إعادة تقديم|Resubmission|Nouvelle soumission
first|أول فحص|First inspection|Premier contrôle
again|إعادة فحص|Reinspection|Nouveau contrôle
plan|مخطط|Drawing|Plan
checklist|قائمة فحص|Checklist|Liste de contrôle
note|إذن توريد|Delivery note|Bon de livraison
certificate|شهادة مطابقة|Certificate of conformity|Certificat de conformité
test|تقرير اختبار|Test report|Rapport d’essai
photos|صور|Photos|Photos
pdf|PDF|PDF|PDF
dwg|DWG|DWG|DWG
reply|رد على الملاحظات|Comment responses|Réponses aux observations
technical|تقرير فني|Technical report|Rapport technique
method|إجراء عمل|Work procedure|Mode opératoire
other|أخرى|Other|Autre
review|للمراجعة|For review|Pour examen
approval|للاعتماد|For approval|Pour approbation
info|للعلم|For information|Pour information
catalog|كتالوج|Catalogue|Catalogue
compliance|جدول مطابقة|Compliance schedule|Tableau de conformité
sample|عينة|Sample|Échantillon
registration|سجل تجاري|Business registration|Immatriculation
quality|شهادة جودة|Quality certificate|Certificat qualité
auth|تفويض المصنع|Manufacturer authorization|Autorisation du fabricant
experience|خبرات سابقة|Past experience|Références antérieures
mail|بريد إلكتروني|Email|Courriel
platform|منصة|Platform|Plateforme
paper|ورقي|Paper|Papier
action|لاتخاذ إجراء|For action|Pour action
conflict|تعارض مخططات|Drawing conflict|Conflit de plans
missing|نقص معلومات|Missing information|Informations manquantes
clarify|استيضاح مواصفة|Specification clarification|Précision de la spécification
blocking|يؤثر على التنفيذ|Affects execution|Incidence sur les travaux
`);
const identifiers = parse(`
IR|طلب فحص أعمال|Work Inspection Request|Demande de contrôle des travaux
MIR|طلب فحص مواد واردة|Material Inspection Request|Demande de contrôle des matériaux
SD|تقديم مخططات تنفيذية|Shop Drawing Submittal|Soumission de plans d’exécution
DS|تقديم مستندات وتقارير|Document Submittal|Soumission de documents
MS|تقديم اعتماد مواد|Material Submittal|Demande d’agrément de matériaux
VAR|طلب اعتماد مورد|Vendor Approval Request|Demande d’agrément d’un fournisseur
LETR-IN|خطاب وارد|Incoming Letter|Courrier entrant
LETR-OUT|خطاب صادر|Outgoing Letter|Courrier sortant
RFI|طلب استفسار فني|Request for Information|Demande d’information technique
NCR|تقرير عدم مطابقة|Nonconformance Report|Rapport de non-conformité
CPC|طلب إذن صب خرسانة|Concrete Pour Clearance Request|Demande d’autorisation de coulage
`);
const fields={
 IR:'description* building area drawing itp inspection actualInspection',
 MIR:'supplier invoice delivery deliveryNote storage',
 SD:'building previous',
 DS:'title* summary*',
 MS:'material* manufacturer model usage spec vendorRef deviation*',
 VAR:'vendor* contacts scope* qual*',
 'LETR-IN':'sender subject original originalDate routeTo action due reply',
 'LETR-OUT':'recipient subject reference body*',
 RFI:'question* drawing spec proposal* impact',
 NCR:'observed requirement finding* cause* corrective* verification*',
 CPC:'element building area planned grade volume drawing',
};
const marks={
 IR:['first again','plan checklist'],MIR:['','note certificate test photos'],SD:['initial resubmit','pdf dwg reply'],
 DS:['test technical method other;review approval info',''],MS:['initial resubmit','catalog compliance test sample'],
 VAR:['initial resubmit','registration quality auth experience'],'LETR-IN':['mail platform paper;info reply action','pdf'],
 'LETR-OUT':['info reply action;mail platform paper','pdf'],RFI:['conflict missing clarify other;blocking','plan photos'],
 NCR:['','photos test certificate'],CPC:['','plan checklist'],
};
export const types=Object.fromEntries(Object.keys(identifiers).map(key=>[key,{
  name:identifiers[key],fields:fields[key].split(' '),marks:marks[key],word:key.startsWith('LETR-'),
}]));
export const codes=parse(`
A|معتمد|Approved|Approuvé
B|معتمد بملاحظات|Approved as noted|Approuvé avec observations
C|تعديل وإعادة تقديم|Revise and resubmit|Réviser et resoumettre
D|مرفوض|Rejected|Refusé
E|للعلم|For information|Pour information
F|اعتماد مشروط|Conditional approval|Approbation conditionnelle
`);
export const languageNames={ar:'العربية',en:'English',fr:'Français','ar-en':'العربية / English','ar-fr':'العربية / Français'};
export function translation(value,language){
  const i={ar:0,en:1,fr:2};
  return language.split('-').map(id=>value?.[i[id]]??'').join(' / ');
}
export const text=(key,language)=>translation(labels[key],language);
export const title=(type,language)=>translation(types[type].name,language);


export const specialSections = {
  NCR:[
    ['issueNcr',['project','ref','issueDate','from','to','area','discipline','observed','requirement','finding*','files','issueBy','receiveBy','received']],
    ['contractorReply',['cause*','correction*','corrective*','responsible','due','replyBy','responseOn']],
    ['verifyNcr',['verification*','ncrStatus','closeDate','verifier']]
  ],
  RFI:[
    ['rfiRequest',['project','ref','issueDate','from','to','area','discipline','drawing','spec','question*','proposal*','files']],
    ['response',['response*','reference','replyFiles','responseOn','verifier']]
  ]
};
export const letterFields=['ref','issueDate','from','to','attention','project','subject','greeting','body','closing','signer','position','files','cc'];
export const materialColumns=['material','manufacturer','itemQuantity','unit','batchNo','approval'];
