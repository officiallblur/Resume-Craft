import { GoogleGenAI, Type } from "@google/genai";
import { ResumeData } from "../types";
import { db, auth } from "../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const logAIInteraction = async (type: string, prompt: string, response: string) => {
  if (!auth.currentUser) return;
  try {
    await addDoc(collection(db, "aiHistory"), {
      userId: auth.currentUser.uid,
      type,
      prompt,
      response,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error logging AI interaction:", error);
  }
};

export const optimizeResume = async (data: ResumeData) => {
  const prompt = `
    Optimize the following resume data for an executive role. 
    Focus on "Editorial Authority", high-impact metrics, and strategic leadership.
    
    Professional Summary: ${data.professionalSummary}
    Work Experience: ${JSON.stringify(data.workExperience)}
    Education: ${JSON.stringify(data.education)}
    Skills: ${JSON.stringify(data.skills)}
    
    Return the optimized data in JSON format matching the input structure.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          professionalSummary: { type: Type.STRING },
          workExperience: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                jobTitle: { type: Type.STRING },
                company: { type: Type.STRING },
                startDate: { type: Type.STRING },
                endDate: { type: Type.STRING },
                accomplishments: { type: Type.STRING }
              }
            }
          },
          skills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                level: { type: Type.NUMBER }
              }
            }
          }
        }
      }
    }
  });

  const result = response.text;
  await logAIInteraction('optimization', prompt, result);
  return JSON.parse(result);
};

export const generateCoverLetter = async (
  resumeData: ResumeData,
  targetCompany: string,
  jobDescription: string,
  tone: string
) => {
  const prompt = `
    Generate a high-end executive cover letter for ${targetCompany} based on this job description:
    "${jobDescription}"
    
    Use the following resume data for context:
    Name: ${resumeData.personalInfo.fullName}
    Summary: ${resumeData.professionalSummary}
    Experience: ${JSON.stringify(resumeData.workExperience)}
    
    Tone: ${tone}
    
    The letter should feel authoritative, editorial, and strategic.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  const result = response.text;
  await logAIInteraction('cover-letter', prompt, result);
  return result;
};

export const enhanceContent = async (
  content: string,
  type: 'rephrase' | 'optimize' | 'metrics'
) => {
  const prompts = {
    rephrase: "Rephrase the following content to be more authoritative, editorial, and strategic for an executive role.",
    optimize: "Optimize the following content by incorporating high-impact keywords relevant to executive leadership and strategic transformation.",
    metrics: "Suggest 3-5 quantifiable achievements or metrics that could be added to the following content to demonstrate measurable impact."
  };

  const prompt = `
    ${prompts[type]}
    
    Content: "${content}"
    
    Return the enhanced content or suggestions as a plain string.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  const result = response.text;
  await logAIInteraction('enhancement', prompt, result);
  return result;
};

export const suggestNewContent = async (data: ResumeData) => {
  const prompt = `
    Based on the following resume data, suggest 3-5 new content sections or specific high-impact bullet points that would strengthen this executive profile.
    Consider missing leadership pillars, strategic oversight areas, or industry-specific achievements that are typically expected at this level.
    
    Current Summary: ${data.professionalSummary}
    Current Experience: ${JSON.stringify(data.workExperience)}
    Current Skills: ${JSON.stringify(data.skills)}
    
    Return the suggestions as a clear, bulleted list with brief explanations for why each suggestion is valuable.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  const result = response.text;
  await logAIInteraction('suggestion', prompt, result);
  return result;
};

export const generateLogo = async () => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: 'A minimalist, professional, and executive-oriented logo for a resume builder app called "Resume Craft". The logo should feature a stylized lens or eye combined with a document or a pen, using a sophisticated color palette of deep navy, slate, and gold. High-end, corporate, and modern aesthetic.',
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      },
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};
