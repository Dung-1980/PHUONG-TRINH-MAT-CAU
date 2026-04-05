import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export async function generateQuestions(difficulty: string): Promise<Question[]> {
  const prompt = `Tạo 5 câu hỏi trắc nghiệm về "Phương trình mặt cầu trong không gian" (Toán lớp 12, chương trình Kết nối tri thức). 
  Độ khó: ${difficulty}.
  Nội dung bao gồm:
  - Tìm tâm và bán kính từ phương trình cho trước.
  - Viết phương trình mặt cầu đi qua các điểm, tiếp xúc với mặt phẳng, hoặc biết đường kính.
  - Vị trí tương đối của điểm và mặt cầu.
  - Các bài toán thực tế hoặc nâng cao.
  
  Yêu cầu:
  - Câu hỏi bằng tiếng Việt.
  - SỬ DỤNG LATEX cho tất cả các công thức toán học (ví dụ: $x^2 + y^2 + z^2 = R^2$, $I(a; b; c)$).
  - Trả về mảng JSON.
  - Mỗi câu hỏi có: content (nội dung), options (mảng 4 lựa chọn), correctAnswer (chỉ số 0-3), explanation (giải thích chi tiết).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              content: { type: Type.STRING },
              options: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ["content", "options", "correctAnswer", "explanation"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    const parsed = JSON.parse(text);
    return parsed.map((q: any, index: number) => ({
      ...q,
      id: `q-${Date.now()}-${index}`
    }));
  } catch (error) {
    console.error("Error generating questions:", error);
    throw error;
  }
}
