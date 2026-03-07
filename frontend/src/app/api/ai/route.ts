import { NextResponse } from "next/server";

export async function POST(req: Request) {

  try {

    const formData = await req.formData();

    // Extract images
    const tissueImage = formData.get("tissue_image");
    const ultrasoundImage = formData.get("ultrasound_image");

    // Extract biomarker fields
    const biomarkers: Record<string, any> = {};

    formData.forEach((value, key) => {

      if (key !== "tissue_image" && key !== "ultrasound_image") {
        biomarkers[key] = value;
      }

    });

    const MODEL_API_URL = process.env.MODEL_API_URL;

    // Dummy response for testing frontend
    if (!MODEL_API_URL || MODEL_API_URL.includes("dummy")) {

      return NextResponse.json({
        success: true,
        source: "dummy",
        received_inputs: biomarkers,
        images_received: {
          tissue: tissueImage ? true : false,
          ultrasound: ultrasoundImage ? true : false,
        },
        output: `✅ Frontend working correctly.

Biomarker fields received: ${Object.keys(biomarkers).length}

Tissue Image Uploaded: ${tissueImage ? "YES" : "NO"}
Ultrasound Image Uploaded: ${ultrasoundImage ? "YES" : "NO"}

You can now connect the real multimodal AI model.`,
      });

    }

    // Forward request to real model API
    const modelRequest = new FormData();

    Object.keys(biomarkers).forEach((key) => {
      modelRequest.append(key, biomarkers[key]);
    });

    if (tissueImage) modelRequest.append("tissue_image", tissueImage as Blob);
    if (ultrasoundImage) modelRequest.append("ultrasound_image", ultrasoundImage as Blob);

    const modelResponse = await fetch(MODEL_API_URL, {
      method: "POST",
      body: modelRequest,
    });

    if (!modelResponse.ok) {
      throw new Error("Model API failed");
    }

    const modelData = await modelResponse.json();

    return NextResponse.json({
      success: true,
      source: "model",
      output: modelData.output,
    });

  } catch (error) {

    return NextResponse.json(
      {
        success: false,
        error: "Failed to process request",
      },
      { status: 500 }
    );

  }

}