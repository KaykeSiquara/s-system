import { useLang, type Lang } from "./i18n";
import "./language.css";

const OPTIONS: { id: Lang; lang: string; name: string; go: string }[] = [
  { id: "en", lang: "en", name: "English", go: "Continue in English" },
  { id: "pt", lang: "pt-BR", name: "Português (Brasil)", go: "Continuar em português" },
];

/** The first screen on a first visit: the language, before anything else. */
export function LanguageChoice() {
  const { setLang } = useLang();
  return (
    <main className="lang-choice">
      <div className="lang-choice__box">
        <p className="lang-choice__brand">S-System</p>
        <h1 className="lang-choice__title">
          <span lang="pt-BR">Escolha o idioma</span>
          <span lang="en" className="lang-choice__second">
            Choose your language
          </span>
        </h1>
        <ul className="lang-choice__options">
          {OPTIONS.map((o) => (
            <li key={o.id}>
              <button type="button" className="lang-choice__option" lang={o.lang} onClick={() => setLang(o.id)}>
                <span className="lang-choice__name">{o.name}</span>
                <span className="lang-choice__go">{o.go}</span>
                <span className="lang-choice__arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="lang-choice__note">
          <span lang="pt-BR">Dá para trocar depois, no topo da página.</span>{" "}
          <span lang="en">You can change it later at the top of the page.</span>
        </p>
      </div>
    </main>
  );
}
