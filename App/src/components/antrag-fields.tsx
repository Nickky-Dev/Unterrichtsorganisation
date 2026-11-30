import { ABTEILUNGEN, ANLAESSE, type AbteilungId, type AntragForm } from "@/lib/domain";
import { Field, SelectInput, TextArea, TextInput } from "@/components/ui";

export function AntragFields({
  abteilungId,
  value,
  onChange,
  disabled,
}: {
  abteilungId: AbteilungId;
  value: AntragForm;
  onChange: (patch: Partial<AntragForm>) => void;
  disabled?: boolean;
}) {
  const dept = ABTEILUNGEN.find((item) => item.id === abteilungId);
  return (
    <div className="space-y-5">
      <Field label="Anlass">
        <SelectInput
          value={value.anlass}
          disabled={disabled}
          onChange={(event) => onChange({ anlass: event.target.value })}
        >
          <option value="">Anlass wählen</option>
          {ANLAESSE.map((anlass) => (
            <option key={anlass} value={anlass}>
              {anlass}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Titel des Antrags">
        <TextInput
          value={value.titel}
          disabled={disabled}
          onChange={(event) => onChange({ titel: event.target.value })}
          placeholder="Worum geht es?"
        />
      </Field>
      <Field label="Beschreibung">
        <TextArea
          value={value.beschreibung}
          disabled={disabled}
          onChange={(event) => onChange({ beschreibung: event.target.value })}
          placeholder="Klasse, Grund und was die Schule dafür tun muss."
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Klasse">
          <TextInput
            value={value.klasse}
            disabled={disabled}
            onChange={(event) => onChange({ klasse: event.target.value })}
            placeholder="z. B. ET-10"
          />
        </Field>
        <Field label="Datum">
          <TextInput
            type="date"
            value={value.datum}
            disabled={disabled}
            onChange={(event) => onChange({ datum: event.target.value })}
          />
        </Field>
      </div>
      {abteilungId === "emt" ? (
        <Field label="Unterrichtsstunden" hint={dept?.hinweis}>
          <TextInput
            value={value.stunden}
            disabled={disabled}
            onChange={(event) => onChange({ stunden: event.target.value })}
            placeholder="z. B. 6"
          />
        </Field>
      ) : null}
      {abteilungId === "ipt" ? (
        <Field label="Raum" hint={dept?.hinweis}>
          <TextInput
            value={value.raum}
            disabled={disabled}
            onChange={(event) => onChange({ raum: event.target.value })}
            placeholder="z. B. Labor 2"
          />
        </Field>
      ) : null}
      {abteilungId === "bbwq" ? (
        <Field label="Partnerbetrieb" hint={dept?.hinweis}>
          <TextInput
            value={value.partner}
            disabled={disabled}
            onChange={(event) => onChange({ partner: event.target.value })}
            placeholder="Name des Betriebs"
          />
        </Field>
      ) : null}
    </div>
  );
}
