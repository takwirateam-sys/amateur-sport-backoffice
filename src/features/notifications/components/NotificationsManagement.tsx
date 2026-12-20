"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  BellRing,
  ChevronRight,
  Languages,
  Info,
  X,
  LoaderCircle,
  Save,
  ShieldCheck,
  Smartphone,
  ToggleLeft,
} from "lucide-react";
import {
  getNotificationVariables,
  getUnsupportedNotificationVariables,
  renderNotificationPreview,
} from "@/features/notifications/lib/template-variables";

type NotificationTranslation = {
  id: string;
  language_code: "fr" | "ar-TN";
  title: string;
  body: string;
  updated_at: string;
};

export type NotificationTemplate = {
  id: string;
  code: string;
  description: string;
  is_active: boolean;
  internal_enabled: boolean;
  push_enabled: boolean;
  updated_at: string;
  notification_translations: NotificationTranslation[];
};

type LanguageCode = "fr" | "ar-TN";

const templateCopy: Record<
  string,
  { label: string; audience: string; description: string }
> = {
  waitlist_promoted: {
    label: "Promotion depuis la liste d’attente",
    audience: "Joueur promu",
    description: "Informe un joueur qu’une place s’est libérée et que sa réservation est confirmée.",
  },
  match_cancelled: {
    label: "Match annulé",
    audience: "Joueurs concernés",
    description: "Prévient les joueurs inscrits lorsqu’un match publié est annulé.",
  },
  match_postponed: {
    label: "Match reporté",
    audience: "Joueurs concernés",
    description: "Informe les joueurs qu’un match est décalé à une date ou une heure ultérieure.",
  },
  match_reminder: {
    label: "Rappel de match",
    audience: "Joueurs confirmés",
    description: "Rappelle aux joueurs confirmés qu’un match commence dans une heure.",
  },
  match_updated: {
    label: "Modification du match",
    audience: "Joueurs concernés",
    description: "Signale une modification des informations ou de l’horaire du match.",
  },
  attendance_present: {
    label: "Présence enregistrée",
    audience: "Joueur concerné",
    description: "Confirme au joueur que sa présence a été enregistrée.",
  },
  attendance_absent: {
    label: "Absence enregistrée",
    audience: "Joueur concerné",
    description: "Informe le joueur que son absence a été enregistrée.",
  },
  reliability_unlocked: {
    label: "Score de fiabilité débloqué",
    audience: "Joueur concerné",
    description: "Informe le joueur que son score de fiabilité est désormais disponible.",
  },
  reliability_updated: {
    label: "Score de fiabilité modifié",
    audience: "Joueur concerné",
    description: "Informe le joueur que son score de fiabilité a évolué.",
  },
};

function Switch({
  checked,
  disabled,
  label,
  onClick,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-[#19A66A]" : "bg-[#CBD5CE]"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function StatusPill({
  enabled,
  enabledLabel = "Activé",
  disabledLabel = "Désactivé",
}: {
  enabled: boolean;
  enabledLabel?: string;
  disabledLabel?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        enabled
          ? "bg-[#E8F5E9] text-[#176B45]"
          : "bg-[#F1F4F1] text-[#718078]"
      }`}
    >
      {enabled ? enabledLabel : disabledLabel}
    </span>
  );
}

export default function NotificationsManagement({
  initialTemplates,
}: {
  initialTemplates: NotificationTemplate[];
}) {
  const [templates, setTemplates] = useState(initialTemplates);
  const [selectedId, setSelectedId] = useState(initialTemplates[0]?.id ?? "");
  const [language, setLanguage] = useState<LanguageCode>("fr");
  const initialFrench = initialTemplates[0]?.notification_translations.find(
    (item) => item.language_code === "fr"
  );
  const [title, setTitle] = useState(initialFrench?.title ?? "");
  const [body, setBody] = useState(initialFrench?.body ?? "");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [variablesHelpOpen, setVariablesHelpOpen] = useState(false);

  const selected = useMemo(
    () => templates.find((template) => template.id === selectedId) ?? null,
    [templates, selectedId]
  );

  const activeCount = templates.filter((template) => template.is_active).length;
  const internalCount = templates.filter(
    (template) => template.is_active && template.internal_enabled
  ).length;
  const pushCount = templates.filter(
    (template) => template.is_active && template.push_enabled
  ).length;

  function selectTemplate(template: NotificationTemplate) {
    const translation = template.notification_translations.find(
      (item) => item.language_code === language
    );
    setSelectedId(template.id);
    setTitle(translation?.title ?? "");
    setBody(translation?.body ?? "");
    setFeedback(null);
  }

  function selectLanguage(nextLanguage: LanguageCode) {
    const translation = selected?.notification_translations.find(
      (item) => item.language_code === nextLanguage
    );
    setLanguage(nextLanguage);
    setTitle(translation?.title ?? "");
    setBody(translation?.body ?? "");
    setFeedback(null);
  }

  async function patch(payload: Record<string, unknown>) {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error ?? "Une erreur est survenue.");
    }

    return result;
  }

  async function updateTemplate(
    template: NotificationTemplate,
    field: "is_active" | "internal_enabled" | "push_enabled"
  ) {
    setSavingKey(`${template.id}:${field}`);
    setFeedback(null);

    try {
      const result = await patch({
        kind: "template",
        id: template.id,
        changes: { [field]: !template[field] },
      });

      setTemplates((current) =>
        current.map((item) =>
          item.id === template.id ? { ...item, ...result.template } : item
        )
      );
      setFeedback({ type: "success", message: "Configuration enregistrée." });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Impossible d’enregistrer.",
      });
    } finally {
      setSavingKey(null);
    }
  }

  async function saveTranslation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;

    setSavingKey("translation");
    setFeedback(null);

    try {
      const result = await patch({
        kind: "translation",
        template_id: selected.id,
        language_code: language,
        title,
        body,
      });

      setTemplates((current) =>
        current.map((item) => {
          if (item.id !== selected.id) return item;
          const remaining = item.notification_translations.filter(
            (translation) => translation.language_code !== language
          );
          return {
            ...item,
            notification_translations: [...remaining, result.translation],
          };
        })
      );
      setFeedback({ type: "success", message: "Traduction enregistrée avec succès." });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Impossible d’enregistrer.",
      });
    } finally {
      setSavingKey(null);
    }
  }

  if (!selected) {
    return (
      <div className="rounded-2xl border border-[#E2E8E0] bg-white p-10 text-center">
        <BellRing className="mx-auto mb-3 text-[#19A66A]" size={28} />
        <p className="font-semibold text-[#123D32]">Aucun modèle de notification trouvé</p>
        <p className="mt-1 text-sm text-[#718078]">
          Vérifie que les neuf modèles ont bien été initialisés dans Supabase.
        </p>
      </div>
    );
  }

  const copy = templateCopy[selected.code] ?? {
    label: selected.code,
    audience: "Destinataire défini par l’événement",
    description: selected.description,
  };

  const availableVariables = getNotificationVariables(selected.code);
  const unsupportedVariables = getUnsupportedNotificationVariables(
    selected.code,
    title,
    body
  );

  function insertVariable(key: string, target: "title" | "body") {
    const token = "{{" + key + "}}";
    if (target === "title") {
      setTitle((current) => current + (current ? " " : "") + token);
    } else {
      setBody((current) => current + (current ? " " : "") + token);
    }
    setVariablesHelpOpen(false);
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#19A66A]">
            <BellRing size={15} />
            Configuration système
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#123D32] sm:text-[30px]">
            Notifications
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[#687970]">
            Gérez les neuf modèles, leurs traductions et les canaux de diffusion de TAKWIRA.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#DCEBE1] bg-[#F0F9F4] px-3 py-2 text-xs font-semibold text-[#176B45]">
          <ShieldCheck size={15} />
          Accès administrateur
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E8E0] bg-white p-4 shadow-[0_4px_20px_rgba(18,61,50,0.035)]">
          <p className="text-xs font-semibold text-[#718078]">Modèles actifs</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#123D32]">
            {activeCount}<span className="ml-1 text-sm font-medium text-[#91A096]">/ {templates.length}</span>
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8E0] bg-white p-4 shadow-[0_4px_20px_rgba(18,61,50,0.035)]">
          <p className="text-xs font-semibold text-[#718078]">Canal interne actif</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#123D32]">
            {internalCount}<span className="ml-1 text-sm font-medium text-[#91A096]">/ {templates.length}</span>
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8E0] bg-white p-4 shadow-[0_4px_20px_rgba(18,61,50,0.035)]">
          <p className="text-xs font-semibold text-[#718078]">Push configurés</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#123D32]">
            {pushCount}<span className="ml-1 text-sm font-medium text-[#91A096]">/ {templates.length}</span>
          </p>
        </div>
      </section>

      <div className="rounded-xl border border-[#F2D9A6] bg-[#FFFAEB] px-4 py-3 text-xs leading-5 text-[#8A5A13]">
        Le canal push reste en préparation : ce panneau permet de configurer son activation par modèle, mais le service d’envoi Expo n’est pas encore déployé. Les notifications internes continuent de fonctionner indépendamment.
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(270px,0.82fr)_minmax(0,1.7fr)]">
        <aside className="overflow-hidden rounded-2xl border border-[#E2E8E0] bg-white shadow-[0_4px_20px_rgba(18,61,50,0.035)]">
          <div className="border-b border-[#EDF1ED] px-4 py-4">
            <h2 className="text-sm font-bold text-[#123D32]">Modèles de notification</h2>
            <p className="mt-1 text-xs text-[#829187]">Sélectionnez un événement à configurer.</p>
          </div>
          <div className="divide-y divide-[#F0F3F0]">
            {templates.map((template) => {
              const itemCopy = templateCopy[template.code];
              const isSelected = template.id === selectedId;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => selectTemplate(template)}
                  className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-[#F8FAF8] ${
                    isSelected ? "bg-[#F0F9F4]" : "bg-white"
                  }`}
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    template.is_active ? "bg-[#E8F5E9] text-[#19A66A]" : "bg-[#F1F4F1] text-[#91A096]"
                  }`}>
                    <BellRing size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold leading-5 text-[#1A2E26]">
                      {itemCopy?.label ?? template.code}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#829187]">
                      {itemCopy?.audience ?? "Événement système"}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className={`h-2 w-2 rounded-full ${
                      template.is_active ? "bg-[#19A66A]" : "bg-[#CBD5CE]"
                    }`} />
                    {isSelected && <ChevronRight size={15} className="text-[#19A66A]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="min-w-0 space-y-5">
          <div className="rounded-2xl border border-[#E2E8E0] bg-white p-5 shadow-[0_4px_20px_rgba(18,61,50,0.035)] sm:p-6">
            <div className="flex flex-col gap-3 border-b border-[#EDF1ED] pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <StatusPill enabled={selected.is_active} />
                  <span className="rounded-md bg-[#F3F6F3] px-2 py-1 font-mono text-[10px] text-[#718078]">
                    {selected.code}
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-[#123D32]">{copy.label}</h2>
                <p className="mt-1 text-sm leading-6 text-[#718078]">{copy.description}</p>
                <p className="mt-2 text-xs font-semibold text-[#526259]">Destinataire : {copy.audience}</p>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#F7F9F7] px-3 py-2">
                <span className="text-xs font-semibold text-[#526259]">Modèle actif</span>
                <Switch
                  checked={selected.is_active}
                  disabled={savingKey !== null}
                  label={`Activer le modèle ${copy.label}`}
                  onClick={() => updateTemplate(selected, "is_active")}
                />
              </div>
            </div>

            <div className="grid gap-3 pt-5 md:grid-cols-2">
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E8EEE9] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8F5E9] text-[#176B45]">
                    <BellRing size={17} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#1A2E26]">Notification interne</p>
                    <p className="mt-0.5 text-[11px] text-[#829187]">Centre de notifications mobile</p>
                  </div>
                </div>
                <Switch
                  checked={selected.internal_enabled}
                  disabled={!selected.is_active || savingKey !== null}
                  label={`Activer le canal interne pour ${copy.label}`}
                  onClick={() => updateTemplate(selected, "internal_enabled")}
                />
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E8EEE9] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#5865A8]">
                    <Smartphone size={17} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#1A2E26]">Notification push</p>
                    <p className="mt-0.5 text-[11px] text-[#829187]">Configuration Expo</p>
                  </div>
                </div>
                <Switch
                  checked={selected.push_enabled}
                  disabled={!selected.is_active || savingKey !== null}
                  label={`Activer le paramètre push pour ${copy.label}`}
                  onClick={() => updateTemplate(selected, "push_enabled")}
                />
              </div>
            </div>

            {selected.push_enabled && (
              <div className="mt-4 rounded-xl border border-[#F2D9A6] bg-[#FFFAEB] px-4 py-3 text-xs leading-5 text-[#8A5A13]">
                Le canal push est marqué comme activé pour ce modèle, mais la livraison Expo n’est pas encore déployée. Aucun push ne sera envoyé pour le moment.
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E2E8E0] bg-white p-5 shadow-[0_4px_20px_rgba(18,61,50,0.035)] sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Languages size={18} className="text-[#19A66A]" />
                  <h2 className="text-base font-extrabold text-[#123D32]">Contenu et traductions</h2>
                  <button
                    type="button"
                    onClick={() => setVariablesHelpOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCEBE1] bg-[#F0F9F4] px-2.5 py-1.5 text-[11px] font-bold text-[#176B45] transition hover:bg-[#E5F4EA]"
                  >
                    <Info size={14} />
                    Variables disponibles
                  </button>
                </div>
                <p className="mt-1 text-xs text-[#829187]">Le contenu enregistré est utilisé pour les prochaines notifications.</p>
              </div>
              <div className="inline-flex rounded-xl bg-[#F1F5F1] p-1">
                <button
                  type="button"
                  onClick={() => selectLanguage("fr")}
                  className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                    language === "fr" ? "bg-white text-[#123D32] shadow-sm" : "text-[#718078]"
                  }`}
                >
                  Français
                </button>
                <button
                  type="button"
                  onClick={() => selectLanguage("ar-TN")}
                  className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                    language === "ar-TN" ? "bg-white text-[#123D32] shadow-sm" : "text-[#718078]"
                  }`}
                >
                  العربية
                </button>
              </div>
            </div>

            <form onSubmit={saveTranslation} className="mt-5 space-y-4">
              <div>
                <label htmlFor="notification-title" className="mb-2 block text-xs font-bold text-[#526259]">
                  Titre de la notification
                </label>
                <input
                  id="notification-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={120}
                  required
                  dir={language === "ar-TN" ? "rtl" : "ltr"}
                  className="w-full rounded-xl border border-[#DDE5DE] bg-white px-4 py-3 text-sm text-[#1A2E26] outline-none transition placeholder:text-[#A0AAA3] focus:border-[#19A66A] focus:ring-4 focus:ring-[#19A66A]/10"
                  placeholder={language === "fr" ? "Ex. : Ton match approche !" : "مثال: مباراتك تقترب!"}
                />
                <p className="mt-1 text-right text-[10px] text-[#91A096]">{title.length}/120</p>
              </div>

              <div className="flex flex-col gap-2 rounded-xl border border-[#DCEBE1] bg-[#F5FAF6] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-[#526259]">
                  Personnalisez vos messages avec des variables dynamiques. Elles seront remplacées automatiquement lors de l’envoi, selon les données de l’événement et la langue du joueur.
                </p>
                <button
                  type="button"
                  onClick={() => setVariablesHelpOpen(true)}
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#176B45] hover:text-[#123D32]"
                >
                  <Info size={14} />
                  Voir le guide
                </button>
              </div>

              <div>
                <label htmlFor="notification-body" className="mb-2 block text-xs font-bold text-[#526259]">
                  Message
                </label>
                <textarea
                  id="notification-body"
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  maxLength={500}
                  required
                  rows={4}
                  dir={language === "ar-TN" ? "rtl" : "ltr"}
                  className="w-full resize-y rounded-xl border border-[#DDE5DE] bg-white px-4 py-3 text-sm leading-6 text-[#1A2E26] outline-none transition placeholder:text-[#A0AAA3] focus:border-[#19A66A] focus:ring-4 focus:ring-[#19A66A]/10"
                  placeholder={language === "fr" ? "Rédigez le contenu de la notification…" : "اكتب محتوى الإشعار…"}
                />
                <p className="mt-1 text-right text-[10px] text-[#91A096]">{body.length}/500</p>
              </div>

              <div className="rounded-xl border border-[#E8EEE9] bg-[#F8FAF8] p-4">
                <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[#718078]">
                  <ToggleLeft size={14} />
                  Aperçu
                </div>
                <div className="rounded-xl border border-[#E7ECE7] bg-white p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8F5E9] text-[#19A66A]">
                      <BellRing size={17} />
                    </span>
                    <div className="min-w-0 flex-1" dir={language === "ar-TN" ? "rtl" : "ltr"}>
                      <p className="text-sm font-bold text-[#1A2E26]">{renderNotificationPreview(title || "Titre de la notification", selected.code)}</p>
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-[#687970]">{renderNotificationPreview(body || "Le contenu de la notification apparaîtra ici.", selected.code)}</p>
                      <p className="mt-2 text-[10px] text-[#A0AAA3]">TAKWIRA · À l’instant</p>
                    </div>
                  </div>
                </div>
              </div>

              {unsupportedVariables.length > 0 && (
                <div role="alert" className="rounded-xl border border-[#F2D9A6] bg-[#FFFAEB] px-4 py-3 text-xs leading-5 text-[#8A5A13]">
                  Variables inconnues ou non disponibles pour cet événement : {unsupportedVariables.join(", ")}. Retire-les ou choisis un modèle compatible avant d’enregistrer.
                </div>
              )}

              {feedback && (
                <div
                  role="status"
                  className={`rounded-xl px-4 py-3 text-xs font-medium ${
                    feedback.type === "success"
                      ? "bg-[#E8F5E9] text-[#176B45]"
                      : "bg-[#FFF1F2] text-[#BE123C]"
                  }`}
                >
                  {feedback.message}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[#EDF1ED] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] leading-5 text-[#829187]">
                  Les notifications déjà créées conservent leur ancien contenu.
                </p>
                <button
                  type="submit"
                  disabled={savingKey !== null || !title.trim() || !body.trim() || unsupportedVariables.length > 0}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#123D32] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#194D3F] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingKey === "translation" ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  Enregistrer la traduction
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>

      <p className="text-center text-[11px] text-[#91A096]">
        Les changements de configuration s’appliquent aux prochains événements. Les opérations métier restent indépendantes des notifications.
      </p>

      {variablesHelpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10251D]/55 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setVariablesHelpOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="notification-variables-title"
            className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E2E8E0] bg-white shadow-2xl"
          >
            <header className="flex items-start justify-between gap-4 border-b border-[#EDF1ED] px-5 py-4 sm:px-6">
              <div>
                <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#19A66A]">
                  <Info size={14} />
                  Guide de rédaction
                </div>
                <h2 id="notification-variables-title" className="text-lg font-extrabold text-[#123D32]">
                  Variables dynamiques
                </h2>
                <p className="mt-1 text-xs leading-5 text-[#718078]">
                  Disponibles pour « {copy.label} ». Clique sur un bouton pour insérer la variable dans ton titre ou ton message.
                </p>
              </div>
              <button
                type="button"
                aria-label="Fermer le guide des variables"
                onClick={() => setVariablesHelpOpen(false)}
                className="rounded-lg p-2 text-[#718078] transition hover:bg-[#F1F5F1] hover:text-[#123D32]"
              >
                <X size={18} />
              </button>
            </header>

            <div className="overflow-y-auto px-5 py-4 sm:px-6">
              <div className="mb-4 rounded-xl border border-[#DCEBE1] bg-[#F5FAF6] px-4 py-3">
                <p className="text-xs font-bold text-[#176B45]">Comment ça marche ?</p>
                <p className="mt-1 text-xs leading-5 text-[#526259]">
                  Écris une variable entre doubles accolades, par exemple <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[#123D32]">{"{{match_name}}"}</code>. À l’envoi, TAKWIRA remplace automatiquement ce code par la vraie valeur. Les dates et heures sont affichées selon l’heure de Tunisie.
                </p>
              </div>

              <div className="space-y-5">
                {[...new Set(availableVariables.map((variable) => variable.group))].map((group) => (
                  <section key={group}>
                    <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[#718078]">{group}</h3>
                    <div className="grid gap-2 md:grid-cols-2">
                      {availableVariables.filter((variable) => variable.group === group).map((variable) => (
                        <article key={variable.key} className="rounded-xl border border-[#E7ECE7] bg-white p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <code className="rounded-md bg-[#F1F5F1] px-2 py-1 font-mono text-[11px] font-bold text-[#176B45]">
                              {"{{" + variable.key + "}}"}
                            </code>
                            <span className="text-[10px] font-semibold text-[#91A096]">Ex. {variable.example}</span>
                          </div>
                          <p className="mt-2 text-xs font-bold text-[#1A2E26]">{variable.label}</p>
                          <p className="mt-1 text-[11px] leading-5 text-[#718078]">{variable.description}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => insertVariable(variable.key, "title")}
                              className="rounded-lg border border-[#DCEBE1] px-2.5 py-1.5 text-[10px] font-bold text-[#176B45] transition hover:bg-[#F0F9F4]"
                            >
                              + Titre
                            </button>
                            <button
                              type="button"
                              onClick={() => insertVariable(variable.key, "body")}
                              className="rounded-lg bg-[#123D32] px-2.5 py-1.5 text-[10px] font-bold text-white transition hover:bg-[#194D3F]"
                            >
                              + Message
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              <p className="mt-5 rounded-xl bg-[#F8FAF8] px-4 py-3 text-[11px] leading-5 text-[#718078]">
                Une variable absente des données de l’événement reste vide. Les variables non reconnues ou non autorisées pour ce type de notification bloquent l’enregistrement afin d’éviter un texte technique visible par le joueur.
              </p>
            </div>

            <footer className="flex justify-end border-t border-[#EDF1ED] px-5 py-3 sm:px-6">
              <button
                type="button"
                onClick={() => setVariablesHelpOpen(false)}
                className="rounded-xl bg-[#123D32] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#194D3F]"
              >
                J’ai compris
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
