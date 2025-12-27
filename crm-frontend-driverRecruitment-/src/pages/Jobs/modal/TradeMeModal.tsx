import { useState } from "react";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import Select from "../../../components/form/Select";

export type TradeMeConfig = {
  draft: boolean;
  dry_run: boolean;
  category_id?: number;
  district_id?: number;
  company_name?: string;
  pay_type?: "Salary" | "Hourly";
  pay_min?: number | "";
  pay_max?: number | "";
  employment_type?: string;
  employment_duration?: string;
  contact_name?: string;
  contact_email?: string;
  application_url?: string;
};

type Props = {
  initial?: Partial<TradeMeConfig>;
  onClose: () => void;
  onSave: (cfg: TradeMeConfig) => void;
};

export default function TradeMeModal({ initial, onClose, onSave }: Props) {
  const [form, setForm] = useState<TradeMeConfig>({
    draft: true,
    dry_run: true,
    pay_type: "Salary",
    ...initial,
  } as TradeMeConfig);

  const upd = (k: keyof TradeMeConfig, v: any) =>
    setForm((p) => ({ ...p, [k]: v }));

  return (
    <div className="p-6 bg-white dark:bg-dark-800 rounded-lg shadow space-y-4">
      <h3 className="text-lg font-semibold">Publish to Trade Me</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Published State</Label>
          <Select
            options={[
              { value: "draft", label: "Draft (not public)" },
              { value: "external", label: "External (live)" },
            ]}
            defaultValue={form.draft ? "draft" : "external"}
            onChange={(v) => upd("draft", v === "draft")}
          />
        </div>

        <div>
          <Label>Dry Run</Label>
          <Select
            options={[
              { value: "1", label: "Yes (estimate fees only)" },
              { value: "0", label: "No (actually post)" },
            ]}
            defaultValue={form.dry_run ? "1" : "0"}
            onChange={(v) => upd("dry_run", v === "1")}
          />
        </div>

        <div>
          <Label>Category ID</Label>
          <Input
            type="number"
            value={form.category_id ?? ""}
            onChange={(e) =>
              upd(
                "category_id",
                e.target.value ? Number(e.target.value) : undefined
              )
            }
            placeholder="e.g. 359"
          />
        </div>

        <div>
          <Label>District ID</Label>
          <Input
            type="number"
            value={form.district_id ?? ""}
            onChange={(e) =>
              upd(
                "district_id",
                e.target.value ? Number(e.target.value) : undefined
              )
            }
            placeholder="e.g. 1"
          />
        </div>

        <div>
          <Label>Company Name</Label>
          <Input
            value={form.company_name ?? ""}
            onChange={(e) => upd("company_name", e.target.value)}
            placeholder="Drive Recruitment"
          />
        </div>

        <div>
          <Label>Pay Type</Label>
          <Select
            options={[
              { value: "Salary", label: "Salary" },
              { value: "Hourly", label: "Hourly" },
            ]}
            defaultValue={form.pay_type ?? "Salary"}
            onChange={(v) => upd("pay_type", v as "Salary" | "Hourly")}
          />
        </div>

        <div>
          <Label>Pay Min</Label>
          <Input
            type="number"
            value={form.pay_min ?? ""}
            onChange={(e) =>
              upd(
                "pay_min",
                e.target.value === "" ? "" : Number(e.target.value)
              )
            }
          />
        </div>

        <div>
          <Label>Pay Max</Label>
          <Input
            type="number"
            value={form.pay_max ?? ""}
            onChange={(e) =>
              upd(
                "pay_max",
                e.target.value === "" ? "" : Number(e.target.value)
              )
            }
          />
        </div>

        <div>
          <Label>Employment Type</Label>
          <Input
            value={form.employment_type ?? ""}
            onChange={(e) => upd("employment_type", e.target.value)}
            placeholder="FullTime / PartTime / Contract"
          />
        </div>

        <div>
          <Label>Employment Duration</Label>
          <Input
            value={form.employment_duration ?? ""}
            onChange={(e) => upd("employment_duration", e.target.value)}
            placeholder="Permanent / Temporary / FixedTerm"
          />
        </div>

        <div>
          <Label>Contact Name</Label>
          <Input
            value={form.contact_name ?? ""}
            onChange={(e) => upd("contact_name", e.target.value)}
          />
        </div>

        <div>
          <Label>Contact Email</Label>
          <Input
            value={form.contact_email ?? ""}
            onChange={(e) => upd("contact_email", e.target.value)}
          />
        </div>

        <div className="md:col-span-2">
          <Label>Application URL</Label>
          <Input
            value={form.application_url ?? ""}
            onChange={(e) => upd("application_url", e.target.value)}
            placeholder="https://driverecruitment.co.nz/jobs/123/apply"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button onClick={onClose} className="px-4 py-2 rounded border">
          Cancel
        </button>
        <button
          onClick={() => onSave(form)}
          className="px-4 py-2 rounded bg-brand-500 text-white hover:bg-brand-600"
        >
          Save
        </button>
      </div>
    </div>
  );
}
