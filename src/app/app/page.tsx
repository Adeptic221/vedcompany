import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { PageBackground } from "@/components/PageBackground";
import { SiteFooter } from "@/components/SiteFooter";
import { AppDownloadBadges } from "@/components/AppDownloadBadges";
import { ANDROID_APK_FILENAME, ANDROID_APK_HREF } from "@/lib/app-download";

export const metadata: Metadata = {
  title: "Приложение VED",
  description:
    "Скачайте приложение VED для Android или установите его на iPhone. Каталог, личный кабинет и заказ работают так же, как на сайте.",
  alternates: {
    canonical: "/app",
  },
};

export default function AppDownloadPage() {
  return (
    <main className="relative ved-screen bg-ved-navy">
      <PageBackground />
      <Header />
      <div className="relative z-10 mx-auto max-w-3xl px-8 py-12 md:px-12">
        <p className="text-xs uppercase tracking-[0.2em] text-white/45">VED</p>
        <h1 className="mt-3 text-3xl font-light uppercase tracking-[0.15em]">
          Приложение
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70">
          В приложении открывается тот же сайт: каталог, личный кабинет, корзина и
          документы. Нужен интернет.
        </p>

        <div className="mt-8">
          <AppDownloadBadges />
        </div>

        <section className="mt-12 border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-xs uppercase tracking-[0.2em] text-white/55">
            Android
          </h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-white/70">
            <li>
              Нажмите ярлык <span className="text-white">Android</span> или{" "}
              <a
                href={ANDROID_APK_HREF}
                download={ANDROID_APK_FILENAME}
                className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
              >
                скачайте файл VED.apk
              </a>
              .
            </li>
            <li>Откройте скачанный файл на телефоне.</li>
            <li>
              Если Android спросит, разрешите установку из браузера или файлов.
            </li>
            <li>Откройте приложение VED и войдите в личный кабинет, как на сайте.</li>
          </ol>
        </section>

        <section
          id="iphone"
          className="mt-6 border border-white/10 bg-white/[0.03] p-6"
        >
          <h2 className="text-xs uppercase tracking-[0.2em] text-white/55">
            iPhone
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            На iPhone приложение ставится с сайта на экран «Домой». После этого
            VED открывается как обычное приложение: каталог и личный кабинет те же.
          </p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-white/70">
            <li>Откройте vedcompany.ru в Safari.</li>
            <li>Нажмите кнопку «Поделиться» внизу экрана.</li>
            <li>Выберите «На экран „Домой“».</li>
            <li>Нажмите «Добавить» — на экране появится иконка VED.</li>
          </ol>
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
