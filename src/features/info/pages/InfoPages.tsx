import { Link } from "react-router";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { INFO_PATHS } from "../.routes/info.paths";

interface Section { title: string; body: string[] }

function InfoPage({ title, intro, sections }: { title: string; intro: string; sections: Section[] }) {
  return (
    <FeaturePage title={title} description={intro}>
      <div className="info-sections">
        {sections.map((section) => (
          <section className="kt-panel info-card" key={section.title}>
            <h2 className="info-card__title">{section.title}</h2>
            {section.body.map((line) => <p key={line}>{line}</p>)}
          </section>
        ))}
        <nav className="info-links" aria-label="صفحات المساعدة">
          <Link to={INFO_PATHS.help}>مركز المساعدة</Link>
          <Link to={INFO_PATHS.privacy}>سياسة الخصوصية</Link>
          <Link to={INFO_PATHS.terms}>الشروط والأحكام</Link>
          <Link to={INFO_PATHS.refund}>سياسة الإلغاء والاسترداد</Link>
        </nav>
      </div>
    </FeaturePage>
  );
}

export const HelpPage = () => (
  <InfoPage
    title="مركز المساعدة"
    intro="إجابات سريعة عن الحجز والتوصيل والإرجاع."
    sections={[
      { title: "كيف أحجز أداة؟", body: ["اختر الأداة أو الباقة، حدّد فترة الإيجار، أضفها إلى السلة ثم أكمل الحجز باختيار عنوان التوصيل وطريقة الدفع."] },
      { title: "كيف يتم التوصيل؟", body: ["نوصل الأدوات إلى عنوانك داخل مناطق التغطية، ويمكنك تتبع حالة الطلب من صفحة «طلباتي»."] },
      { title: "ما هو التأمين؟", body: ["مبلغ مسترد يُحجز لحين إرجاع الأدوات وفحصها، ويُعاد إليك إذا عادت بحالة جيدة."] },
      { title: "تحتاج مساعدة أكثر؟", body: ["راسلنا على kanztools@gmail.com أو اتصل على 0920039623."] },
    ]}
  />
);

export const PrivacyPage = () => (
  <InfoPage
    title="سياسة الخصوصية"
    intro="كيف نتعامل مع بياناتك."
    sections={[
      { title: "ما نجمعه", body: ["بيانات الحساب (الاسم ورقم الهاتف والبريد) وعناوين التوصيل وسجل طلباتك."] },
      { title: "كيف نستخدمها", body: ["لتنفيذ الحجز والتوصيل والتواصل معك بخصوص طلبك فقط، ولا نبيعها لأطراف أخرى."] },
      { title: "حقوقك", body: ["يمكنك تعديل بياناتك وعناوينك من صفحة الحساب في أي وقت."] },
    ]}
  />
);

export const TermsPage = () => (
  <InfoPage
    title="الشروط والأحكام"
    intro="باستخدامك كنز تولز فأنت توافق على ما يلي."
    sections={[
      { title: "الإيجار", body: ["تُؤجَّر الأدوات للفترة المحددة في الطلب، وتلتزم بإرجاعها في موعدها وبالحالة التي استلمتها بها."] },
      { title: "التأمين", body: ["يُحصَّل التأمين عند الحجز ويُسترد بعد فحص الأدوات، وقد يُخصم منه قيمة أي تلف."] },
      { title: "المسؤولية", body: ["المستأجر مسؤول عن الأدوات خلال فترة الإيجار، ويُستخدم كل جهاز وفق تعليمات الاستخدام."] },
    ]}
  />
);

export const RefundPage = () => (
  <InfoPage
    title="سياسة الإلغاء والاسترداد"
    intro="متى يمكنك إلغاء الحجز وكيف تسترد أموالك."
    sections={[
      { title: "الإلغاء", body: ["يمكن إلغاء الطلب قبل تسليمه للمندوب، وبعد ذلك يتواصل الفريق معك لترتيب الإرجاع."] },
      { title: "الاسترداد", body: ["يُعاد مبلغ التأمين بعد فحص الأدوات المرتجعة، بنفس طريقة الدفع التي اخترتها عند الطلب."] },
    ]}
  />
);
