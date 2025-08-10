import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  createWarehouse,
  updateWarehouse,
  getWarehouse,
  type Warehouse,
} from "../api/warehouse";
import { useNavigate, useParams } from "react-router-dom";

export default function WarehouseForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Warehouse>();

  useEffect(() => {
    if (isEdit) {
      getWarehouse(Number(id!)).then((w) => {
        setValue("name", w.name);
        setValue("address", w.address);
        setValue("country", w.country);
        setValue("timezone", w.timezone);
        setValue("manager", w.manager);
        setValue("logoUrl", w.logoUrl || "");
      });
    }
  }, [id, isEdit, setValue]);

  async function onSubmit(data: Warehouse) {
    try {
      if (isEdit) await updateWarehouse(Number(id!), data);
      else await createWarehouse(data);
      navigate("/warehouses");
    } catch (e) {
      console.error("Failed to save warehouse", e);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-xl border border-zinc-200 bg-white p-5">
        <h1 className="text-xl font-semibold">
          {isEdit ? "Edit Warehouse" : "New Warehouse"}
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field
              label="Name"
              error={errors.name?.message}
              input={
                <input
                  {...register("name", { required: "Required" })}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              }
            />
            <Field
              label="Country"
              error={errors.country?.message}
              input={
                <input
                  {...register("country", { required: "Required" })}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              }
            />
            <Field
              label="Timezone"
              error={errors.timezone?.message}
              input={
                <input
                  {...register("timezone", { required: "Required" })}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              }
            />
            <Field
              label="Manager"
              error={errors.manager?.message}
              input={
                <input
                  {...register("manager", { required: "Required" })}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              }
            />
            <Field
              label="Address"
              full
              error={errors.address?.message}
              input={
                <input
                  {...register("address", { required: "Required" })}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              }
            />
            <Field
              label="Logo URL"
              full
              error={errors.logoUrl?.message}
              input={
                <input
                  {...register("logoUrl")}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  placeholder="https://…"
                />
              }
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => navigate("/warehouses")}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-60 hover:enabled:bg-blue-700"
            >
              {isEdit ? "Save" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** Small helper component for tidy forms */
function Field({
  label,
  input,
  error,
  full,
}: {
  label: string;
  input: React.ReactNode;
  error?: string;
  full?: boolean;
}) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <label className="block text-sm font-medium text-zinc-700">{label}</label>
      <div className="mt-1">{input}</div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
