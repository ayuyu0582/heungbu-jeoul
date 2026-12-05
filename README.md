# 흥부네 저울로 고고~!

초등학교 3학년 2학기 수학 5단원 「무게와 들이」를 복습하는 3D 놀이예요.
흥부네 박에서 쏟아진 쌀을 저울로 재고, 이웃에게 나누고, 물을 길어 국을 끓이고, 놀부의 엉터리 단위를 바로잡아요.

- 놀이 주소: https://ayuyu0582.github.io/heungbu-jeoul/
- 화면 8개, 문제 32개
- 휴대폰(세로), 태블릿, 컴퓨터, 전자칠판에서 열 수 있어요.
- 틀려도 점수를 깎지 않아요. 도움말을 보고 다시 골라요.
- 설치나 로그인 없이 주소만 열면 돼요.

<img src="screenshots/wide.jpg" alt="컴퓨터에서 본 화면" width="760">

## 화면 사진

| 첫 화면 | 1 쌀 무게 재기 | 2 쌀 나눠 주기 | 3 물 붓기 | 4 물 들이 재기 |
| :---: | :---: | :---: | :---: | :---: |
| <img src="screenshots/0-title.jpg" width="150"> | <img src="screenshots/1-weigh.jpg" width="150"> | <img src="screenshots/2-share.jpg" width="150"> | <img src="screenshots/3-pour.jpg" width="150"> | <img src="screenshots/4-measure.jpg" width="150"> |

| 5 국 끓이기 | 6 어림하기 | 7 틀린 단위 찾기 | 8 바로 쓰기 | 끝 화면 |
| :---: | :---: | :---: | :---: | :---: |
| <img src="screenshots/5-cook.jpg" width="150"> | <img src="screenshots/6-guess.jpg" width="150"> | <img src="screenshots/7-wrong.jpg" width="150"> | <img src="screenshots/8-fix.jpg" width="150"> | <img src="screenshots/9-end.jpg" width="150"> |

## 진행

첫 화면 → 화면 1~8 → 끝 화면. 화면마다 문제가 3~5개 있고, 모두 풀면 다음 화면으로 넘어가요.

| 번호 | 화면 | 자리 | 수학 내용 |
| --- | --- | --- | --- |
| 1 | 쌀 무게 재기 | 마당 | 저울 눈금 읽기 (kg 과 g) |
| 2 | 이웃에게 쌀 나눠 주기 | 사립문 | 됫박으로 무게 맞추기, 무게의 덧셈과 뺄셈 |
| 3 | 물 붓기 | 우물가 | 들이 비교하기 (바가지로 몇 번) |
| 4 | 물 들이 재기 | 우물가 | 눈금 물통 읽기 (L 와 mL), L 를 mL 로 바꾸기 |
| 5 | 국 끓이기 | 부엌 | 들이의 덧셈과 뺄셈 |
| 6 | 끓는 동안 어림하기 | 부엌, 마당 | 들이와 무게 어림하기 |
| 7 | 틀린 단위 찾기 | 사립문 | 알맞지 않은 단위 찾기 |
| 8 | 바로 쓰기 | 마루 | 알맞은 단위로 고쳐 쓰기 |

- 2번과 5번 화면의 뒤쪽 문제에는 받아올림과 받아내림이 있어요.
- 무대는 손가락이나 마우스로 끌어서 돌려 볼 수 있어요.

## 수업에서 쓰기

- 전자칠판에 띄워 함께 풀거나, 학생 기기에서 혼자 풀 수 있어요.
- 중간에 닫아도 괜찮아요. 다시 열면 첫 화면에 「이어서 하기」 버튼이 생겨요.
- 기기가 느리면 화면 오른쪽 위의 「화질」 버튼을 눌러 「낮음」으로 바꿔요.
- 놀이 주소 뒤에 아래 글자를 붙이면 그 화면부터 열려요.

| 붙이는 글자 | 열리는 화면 |
| --- | --- |
| `?scene=weigh` | 1 쌀 무게 재기 |
| `?scene=share` | 2 이웃에게 쌀 나눠 주기 |
| `?scene=pour` | 3 물 붓기 |
| `?scene=measure` | 4 물 들이 재기 |
| `?scene=cook` | 5 국 끓이기 |
| `?scene=guess` | 6 끓는 동안 어림하기 |
| `?scene=wrong` | 7 틀린 단위 찾기 |
| `?scene=fix` | 8 바로 쓰기 |

## 기록과 개인 정보

- 이름이나 점수를 묻지 않고, 아무것도 밖으로 보내지 않아요.
- 이 브라우저에 기억하는 것은 두 가지뿐이에요. 어느 화면까지 했는지(끝 화면까지 가면 지워요)와 고른 화질이에요.

## 파일

- `src/data.js`: 대사와 문제 (글만 고칠 때는 여기만 보면 돼요)
- `src/stage.js`, `src/chars.js`, `src/scale.js`: 3D 마당, 인물, 눈금 저울
- `src/look.js`: 수채화풍 재질과 윤곽선
- `src/main.js`: 놀이 흐름과 1~2번 화면. 3~8번 화면은 파일이 하나씩 있어요 (`pour.js`, `measure.js`, `cook.js`, `guess.js`, `wrong.js`, `fix.js`)
- `test/e2e.mjs`: 처음부터 끝 화면까지 자동으로 넘겨 보는 점검

## 실행과 점검

```
npm install
npm run dev
npm run build && npm run preview &
npm run test:e2e
```

`main` 에 올리면 GitHub Actions 가 빌드해서 GitHub Pages 로 내보내요 (`.github/workflows/deploy.yml`).

## 버전

- v1.0.0 (2026-12-04): 첫 화면, 화면 8개, 끝 화면, 이어서 하기

만든 사람 Uyu
