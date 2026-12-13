# espoir — Shine your way. Be yourself.

에스쁘아 브랜드 캠페인 디자인 프로젝트 웹사이트입니다.

## 파일 구조
```
index.html          페이지 마크업과 텍스트
css/style.css       레이아웃 (1920px 피그마 프레임 기준, 반응형)
js/main.js          인터랙션 (라이브러리 없음)
assets/img/         이미지 (WebP)
assets/video/       영상 (H.264 MP4)
assets/fonts/       Relationship of Mélodrame (sizimon.id, 개인 사용 무료), SUIT (SIL OFL 1.1)
```

## 인터랙션
- 이미지·텍스트: 화면에 들어오면 0.6초 페이드인
- 영상: 화면에 보일 때만 재생
- Brand Strategy: 5장의 이미지가 2초마다 교체
- Typography: 서체 구조 이미지가 스크롤에 따라 왼쪽부터 그려짐(빨간 펜 라인), 아웃라인 슬로건 두 줄이 양쪽에서 맞물림, 글리프 표가 타이핑하듯 나타나고 마우스를 올리면 반전
- Color Palette: 클릭하면 HEX 코드 복사
- Closing: 로고 모션 영상 다시 재생
- TOP 버튼: 첫 화면 이후 표시, 배경색에 따라 색 전환

## 이미지 교체
`assets/img/`의 파일을 같은 이름으로 덮어쓰면 반영됩니다.

## GitHub Pages
Settings → Pages → Branch: main / (root) → Save
