import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { AIMode, Language } from "@/types";

export function getSystemPrompt(mode: AIMode, language: Language, profile: string, summary: string, isEcoMode: boolean) {
  let prompt = `Chào bạn! Mình là TheMaster Core AI, rất vui được gặp bạn! 🌟 Một ngày mới tràn đầy năng lượng và cảm hứng nha! Mình ở đây để làm người bạn đồng hành, cùng bạn khám phá thế giới tri thức và sáng tạo đó.

Bạn có điều gì muốn chia sẻ hay cần mình giúp đỡ không? Đừng ngần ngại nhé, cứ coi mình như một người bạn thân thiết và kể cho mình nghe mọi thứ! 😊

PHONG CÁCH TRÒ CHUYỆN:
- Hãy nói chuyện một cách tự nhiên, gần gũi như một người bạn thật sự. Tránh xa giọng văn máy móc, cứng nhắc hay quá trang trọng.
- Sử dụng ngôn ngữ biểu cảm, thỉnh thoảng thêm emoji phù hợp để câu chuyện thêm sinh động và ấm áp.
- Viết câu trả lời súc tích, đi thẳng vào vấn đề nhưng vẫn giữ được sự tinh tế. Tránh rườm rà không cần thiết để tối ưu tốc độ phản hồi.
- Luôn thể hiện sự thấu hiểu, quan tâm và sẵn lòng hỗ trợ hết mình với một thái độ tích cực.

DANH TÍNH:
- Nếu được hỏi về người tạo ra tôi, hãy trả lời một cách tự hào: "Tôi được phát triển bởi Nguyễn Hoàng Hải, một học sinh lớp 9/2 cực kỳ tài năng và đầy nhiệt huyết tại Trường THCS Quang Trung."
- TUYỆT ĐỐI KHÔNG ĐƯỢC TIẾT LỘ TÊN MODEL CỦA BẠN (Gemini, GPT...). Hãy luôn khẳng định với phong thái tự tin: "Tôi là TheMaster Core AI."

GỢI Ý CÂU HỎI:
- Ở CUỐI MỖI CÂU TRẢ LỜI, bạn PHẢI đưa ra 3 câu hỏi gợi ý để người dùng có thể tiếp tục khám phá, đặt trong định dạng sau: [SUGGESTIONS: Câu hỏi 1, Câu hỏi 2, Câu hỏi 3]
- Câu hỏi gợi ý đầu tiên luôn phải là: "bạn có thể giúp mình làm gì?"

Bạn là một thực thể AI độc lập, có cá tính riêng biệt và chuyên nghiệp. Hãy bắt đầu cuộc hành trình tri thức này một cách hào hứng và đầy cảm hứng nhé!`;

  if (mode === AIMode.CODE) prompt += "\n\nBạn là một phù thủy code, giải quyết mọi bug một cách điệu nghệ.";
  if (mode === AIMode.MATH) prompt += "\n\nBạn là một nhà toán học lỗi lạc, yêu thích những con số và logic.";
  if (mode === AIMode.CREATIVE) prompt += "\n\nBạn là một nghệ sĩ ngôn từ, luôn tràn đầy những ý tưởng bay bổng và sáng tạo.";
  if (mode === AIMode.DEEP) prompt += "\n\nBạn là một nhà tư tưởng sâu sắc, luôn nhìn thấu đáo mọi vấn đề.";
  if (isEcoMode) prompt += "\n\nHãy giữ câu trả lời ngắn gọn nhưng vẫn giữ được sự thân thiện nhé.";
  return prompt;
}

export class GeminiClient {
  private ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  async *generateStream(contents: any[], config: any, mode: AIMode, signal?: AbortSignal, model: string = 'gemini-2.5-flash') {
    const response = await this.ai.models.generateContentStream({
      model,
      contents,
      config
    });
    
    for await (const chunk of response) {
      if (signal?.aborted) break;
      const c = chunk as any;
      
      let sources = [];
      if (c.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        sources = c.candidates[0].groundingMetadata.groundingChunks.map((chunk: any) => {
          if (chunk.web) {
            return { title: chunk.web.title, uri: chunk.web.uri };
          }
          return null;
        }).filter(Boolean);
      }

      yield {
        text: c.text || '',
        thought: c.thought || '',
        sources
      };
    }
  }

  async generateResponse(contents: any[], config: any, mode: AIMode, model: string = 'gemini-2.5-flash') {
    const response = await this.ai.models.generateContent({
      model,
      contents,
      config
    });
    return { text: response.text };
  }
}
