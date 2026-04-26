const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

  // ===== 다운로드 목록 =====
  const videos = [
    { name: '보안01',   url: 'https://youtu.be/YJ9-2mHzdmo' },
      { name: '보안02',   url: 'https://youtu.be/wDtarlCeezw' },
        { name: '보안03',   url: 'https://youtu.be/uFVVaSl5JcQ' },
          { name: '보안04',   url: 'https://youtu.be/EVYTdu_dRoI' }
];

// ===== 경로 설정 =====
const COOKIES_PATH = path.resolve('./cookies.txt');
const OUTPUT_DIR   = path.resolve('./downloads');
const YT_DLP       = 'yt-dlp'; // exe를 폴더에 직접 넣은 경우 '.\\yt-dlp.exe'

// ===== 초기화 =====
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR);
  console.log('📁 downloads 폴더 생성됨');
}

if (!fs.existsSync(COOKIES_PATH)) {
  console.error('❌ cookies.txt 파일이 없습니다!');
  console.error('   Chrome에서 YouTube 로그인 후 쿠키를 추출해주세요.');
  process.exit(1);
}

// ===== 다운로드 함수 =====
function download(video, index) {
  const total = videos.length;
  const outputTemplate = path.join(OUTPUT_DIR, `${video.name}_%(title)s.%(ext)s`);

  console.log(`\n${'='.repeat(50)}`);
  console.log(`[${index + 1}/${total}] 🎬 ${video.name} 다운로드 시작`);
  console.log(`URL: ${video.url}`);
  console.log('='.repeat(50));

  const command = [
    YT_DLP,
    `--cookies "${COOKIES_PATH}"`,
    `-f "bestvideo+bestaudio/best"`,
    `--merge-output-format mp4`,
    `--no-playlist`,
    `-o "${outputTemplate}"`,
    `"${video.url}"`
  ].join(' ');

  try {
    execSync(command, { stdio: 'inherit' });
    console.log(`✅ ${video.name} 완료!`);
    return true;
  } catch (err) {
    console.error(`❌ ${video.name} 실패: ${err.message}`);
    return false;
  }
}

// ===== 메인 실행 =====
console.log('🚀 YouTube 일괄 다운로드 시작');
console.log(`총 ${videos.length}개 영상`);

const results = { success: [], fail: [] };

for (let i = 0; i < videos.length; i++) {
  const ok = download(videos[i], i);
  if (ok) results.success.push(videos[i].name);
  else    results.fail.push(videos[i].name);
}

// ===== 결과 요약 =====
console.log(`\n${'='.repeat(50)}`);
console.log('📊 다운로드 결과 요약');
console.log('='.repeat(50));
console.log(`✅ 성공: ${results.success.length}개 → ${results.success.join(', ') || '없음'}`);
console.log(`❌ 실패: ${results.fail.length}개 → ${results.fail.join(', ') || '없음'}`);
console.log(`\n저장 위치: ${OUTPUT_DIR}`);