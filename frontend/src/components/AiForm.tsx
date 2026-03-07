"use client";

import { useState } from "react";

const fields = [
  { name: "Age", type: "number" },
  { name: "Menopause", type: "number" },

  { name: "alpha_fetoprotein", type: "number" },
  { name: "CA_125", type: "number" },
  { name: "CA_19_9", type: "number" },
  { name: "CA_72_4", type: "number" },
  { name: "CEA", type: "number" },
  { name: "HE4", type: "number" },

  { name: "albumin", type: "number" },
  { name: "Alkaline_phosphatase", type: "number" },
  { name: "Alanine_aminotransferase", type: "number" },
  { name: "Aspartate_aminotransferase", type: "number" },

  { name: "creatinine", type: "number" },
  { name: "blood_urea_nitrogen", type: "number" },

  { name: "hemoglobin", type: "number" },
  { name: "platelet_count", type: "number" },

  { name: "glucose", type: "number" },
  { name: "Anion_gap", type: "number" },
];

export default function AiForm() {
  const [formData, setFormData] = useState<any>({});
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const [tissueImage, setTissueImage] = useState<File | null>(null);
  const [ultrasoundImage, setUltrasoundImage] = useState<File | null>(null);

  const handleChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    setLoading(true);
    setResult("");

    const data = new FormData();

    // append biomarker inputs
    Object.keys(formData).forEach((key) => {
      data.append(key, formData[key]);
    });

    // append images
    if (tissueImage) {
      data.append("tissue_image", tissueImage);
    }

    if (ultrasoundImage) {
      data.append("ultrasound_image", ultrasoundImage);
    }

    const res = await fetch("/api/ai", {
      method: "POST",
      body: data,
    });

    const response = await res.json();

    setResult(response.output);
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6">

      <h2 className="text-2xl font-bold">
        Ovarian Cancer Risk Assessment
      </h2>

      {/* Biomarker Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((field) => (
          <div key={field.name} className="flex flex-col">
            <label className="text-sm font-medium mb-1">
              {field.name.replace(/_/g, " ")}
            </label>
            <input
              type={field.type}
              name={field.name}
              onChange={handleChange}
              className="p-2 border rounded-lg"
            />
          </div>
        ))}
      </div>

      {/* Tissue Image Upload */}
      <div className="flex flex-col">
        <label className="font-medium">
          Tissue Image (Histopathology)
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={(e: any) =>
            setTissueImage(e.target.files[0])
          }
        />
      </div>

      {/* Ultrasound Upload */}
      <div className="flex flex-col">
        <label className="font-medium">
          Ultrasound Image
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={(e: any) =>
            setUltrasoundImage(e.target.files[0])
          }
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bg-black text-white px-6 py-3 rounded-lg"
      >
        {loading ? "Analyzing..." : "Predict"}
      </button>

      {result && (
        <div className="p-4 border rounded-lg bg-gray-50">
          {result}
        </div>
      )}
    </form>
  );
}