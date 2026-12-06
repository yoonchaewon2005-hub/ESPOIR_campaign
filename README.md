# espoir — Shine your way. Be yourself.

에스쁘아 브랜드 캠페인 디자인 프로젝트 웹사이트입니다.
얼굴을 넘어 어깨와 무릎까지, 글리터로 확장하는 자기표현의 캠페인을 소개합니다.

## 구성
Intro → About → Brand Strategy → Campaign Concept → Visual Identity → Design System → Package Design → Pop-up Store → Instagram Feed → Closing

## 파일 구조
```
index.html          페이지 마크업과 텍스트
css/style.css       레이아웃 (1920px 디자인 그리드 기준, 반응형)
js/main.js          스크롤 인터랙션 (GSAP + ScrollTrigger, Lenis)
assets/img/         이미지 (WebP)
assets/video/       영상 (H.264 MP4)
```

## 이미지 교체
`assets/img/` 안의 파일을 같은 이름으로 덮어쓰면 바로 반영됩니다.
현재 이미지는 피그마 화면에서 1배율로 내보낸 것이라, 원본(2배 크기 권장)으로 바꾸면 고해상도 화면에서 더 선명해집니다.

## GitHub Pages로 공개하기
1. 저장소 **Settings → Pages**
2. Source: **Deploy from a branch**, Branch: **main**, 폴더: **/ (root)** → Save
3. 1~2분 뒤 `https://<아이디>.github.io/<저장소이름>/` 에서 확인

## 로컬에서 보기
폴더에서 `python -m http.server` 실행 후 http://localhost:8000 접속
(파일을 더블클릭해 열면 영상 재생이 막힐 수 있습니다.)
