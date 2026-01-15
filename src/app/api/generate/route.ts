import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: '프롬프트를 입력해주세요.' },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API 키가 설정되지 않았습니다.' },
        { status: 500 }
      );
    }

    // Gemini 모델 초기화
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' });

    // 블로그 글 생성
    const systemPrompt = `당신은 전문 블로그 작가입니다. 사용자의 요청에 따라 SEO 최적화된 매력적인 블로그 글을 작성해주세요.
          
다음 형식으로 작성해주세요:
- 매력적인 제목 (H1 형식)
- 흥미로운 도입부
- 소제목(H2)과 함께 구조화된 본문
- 실용적인 팁이나 정보
- 마무리 요약

HTML 형식으로 작성하되 <html>, <body> 태그 없이 본문 내용만 작성해주세요.
이미지가 필요한 위치에는 [IMAGE: 이미지 설명] 형식의 플레이스홀더를 넣어주세요.
각 문단과 소제목 사이에 이미지 위치를 2~3곳 지정해주세요.`;

    const result = await model.generateContent([
      { text: systemPrompt },
      { text: `사용자 요청: ${prompt}` }
    ]);

    const response = await result.response;
    const generatedContent = response.text() || '';

    // 이미지 플레이스홀더 추출
    const imageMatches = generatedContent.match(/\[IMAGE: ([^\]]+)\]/g) || [];
    const imagePrompts = imageMatches.map((match: string) =>
      match.replace(/\[IMAGE: ([^\]]+)\]/, '$1')
    );

    // Imagen 3으로 이미지 생성
    const imageUrls: string[] = [];

    // Imagen 3 모델로 이미지 생성 시도
    try {
      const imagenModel = genAI.getGenerativeModel({ model: 'imagen-3.0-generate-002' });

      for (const imagePrompt of imagePrompts.slice(0, 3)) { // 최대 3개 이미지
        try {
          const imageResult = await imagenModel.generateContent({
            contents: [{
              role: 'user',
              parts: [{ text: `블로그 포스트용 고품질 이미지: ${imagePrompt}. 깔끔하고 전문적인 스타일로, 블로그에 적합한 밝고 선명한 이미지.` }]
            }],
            generationConfig: {
              responseModalities: ['image', 'text'],
            } as Record<string, unknown>,
          });

          const imageResponse = await imageResult.response;
          const imageParts = imageResponse.candidates?.[0]?.content?.parts;

          if (imageParts) {
            for (const part of imageParts) {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const inlineData = (part as any).inlineData;
              if (inlineData) {
                // Base64 이미지를 data URL로 변환
                const dataUrl = `data:${inlineData.mimeType};base64,${inlineData.data}`;
                imageUrls.push(dataUrl);
                break;
              }
            }
          }
        } catch (imageError) {
          console.error('이미지 생성 오류:', imageError);
          // 이미지 생성 실패해도 계속 진행
        }
      }
    } catch (imagenError) {
      console.error('Imagen 모델 초기화 오류:', imagenError);
      // Imagen을 사용할 수 없는 경우 이미지 없이 진행
    }

    // 이미지 URL로 플레이스홀더 교체
    let finalContent = generatedContent;
    imageMatches.forEach((match: string, index: number) => {
      if (imageUrls[index]) {
        finalContent = finalContent.replace(
          match,
          `<figure class="blog-image"><img src="${imageUrls[index]}" alt="${imagePrompts[index]}" /><figcaption>${imagePrompts[index]}</figcaption></figure>`
        );
      } else {
        // 이미지가 없으면 플레이스홀더 제거
        finalContent = finalContent.replace(match, '');
      }
    });

    return NextResponse.json({
      content: finalContent,
      images: imageUrls,
    });
  } catch (error) {
    console.error('생성 오류:', error);
    return NextResponse.json(
      { error: '콘텐츠 생성 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
