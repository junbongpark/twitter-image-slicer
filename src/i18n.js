import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  ko: {
    translation: {
      title: '트위터 세로 이미지 분할기',
      subtitle: '세로 이미지를 트위터에 최적화된 가로 이미지들로 분할합니다',
      upload: {
        title: '이미지 업로드',
        dragDrop: '클릭하거나 이미지를 드래그하세요',
        formats: 'JPG, PNG, WEBP 지원',
        recommend: '9:16 이상의 세로 이미지를 권장합니다'
      },
      editor: {
        adjustPosition: '이미지 위치 조절',
        dragToAdjust: '드래그하여 원하는 부분을 선택하세요',
        splitCount: '분할 수',
        split2: '2분할',
        split3: '3분할',
        split4: '4분할',
        generate: '분할 이미지 생성',
        reset: '다시 선택'
      },
      result: {
        title: '분할 결과',
        uploadOrder: '트위터 업로드 순서',
        orderGuide: '아래 순서대로 이미지를 업로드하세요',
        downloadAll: '전체 다운로드 (ZIP)',
        download: '다운로드',
        newImage: '새 이미지 분할'
      },
      footer: {
        description: '이 도구는 세로 이미지를 트위터 타임라인에서 크게 보이도록 분할합니다'
      }
    }
  },
  ja: {
    translation: {
      title: 'Twitter縦画像分割ツール',
      subtitle: '縦長画像をTwitterに最適化された横長画像に分割します',
      upload: {
        title: '画像アップロード',
        dragDrop: 'クリックまたは画像をドラッグしてください',
        formats: 'JPG, PNG, WEBP対応',
        recommend: '9:16以上の縦長画像を推奨'
      },
      editor: {
        adjustPosition: '画像位置調整',
        dragToAdjust: 'ドラッグして使いたい部分を選択',
        splitCount: '分割数',
        split2: '2分割',
        split3: '3分割',
        split4: '4分割',
        generate: '分割画像を生成',
        reset: '再選択'
      },
      result: {
        title: '分割結果',
        uploadOrder: 'Twitterアップロード順序',
        orderGuide: '以下の順番で画像をアップロードしてください',
        downloadAll: '一括ダウンロード (ZIP)',
        download: 'ダウンロード',
        newImage: '新しい画像を分割'
      },
      footer: {
        description: 'このツールは縦長画像をTwitterタイムラインで大きく表示されるように分割します'
      }
    }
  },
  en: {
    translation: {
      title: 'Twitter Vertical Image Slicer',
      subtitle: 'Split vertical images into Twitter-optimized horizontal images',
      upload: {
        title: 'Upload Image',
        dragDrop: 'Click or drag an image here',
        formats: 'Supports JPG, PNG, WEBP',
        recommend: 'Recommended: 9:16 or taller vertical images'
      },
      editor: {
        adjustPosition: 'Adjust Position',
        dragToAdjust: 'Drag to select the area you want',
        splitCount: 'Split Count',
        split2: '2 Parts',
        split3: '3 Parts',
        split4: '4 Parts',
        generate: 'Generate Split Images',
        reset: 'Reset'
      },
      result: {
        title: 'Split Result',
        uploadOrder: 'Twitter Upload Order',
        orderGuide: 'Upload images in this order',
        downloadAll: 'Download All (ZIP)',
        download: 'Download',
        newImage: 'Split New Image'
      },
      footer: {
        description: 'This tool splits vertical images to display larger on Twitter timeline'
      }
    }
  }
};

// Detect browser language
const getBrowserLanguage = () => {
  const lang = navigator.language || navigator.userLanguage;
  if (lang.startsWith('ko')) return 'ko';
  if (lang.startsWith('ja')) return 'ja';
  return 'en';
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getBrowserLanguage(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
