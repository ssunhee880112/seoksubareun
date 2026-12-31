/* =====================================================
   석수바른내과의원 홈페이지 - 자주 바꾸는 값 모음
   이 파일만 고치면 전체 페이지에 한 번에 반영됩니다.
   ===================================================== */
window.SITE = {
  /* 외부 링크 : 주소가 비어 있으면 "준비 중" 안내가 뜹니다 */
  links: {
    booking: "",   // 네이버 예약 주소
    blog: "",      // 네이버 블로그 주소
    map: "https://map.naver.com/p/search/" + encodeURIComponent("경기도 안양시 만안구 안양로 479")
  },

  /* 사진 : images 폴더에 넣고 파일 경로를 적으면 "사진 준비 중" 자리에 표시됩니다
     예) doctorTae: "images/doctor-tae.jpg" */
  photos: {
    hero1: "images/banner-1.webp",          // 메인 배너 1 : 기본에 충실한 진료 (가로형 권장)
    hero2: "images/banner-2.webp",          // 메인 배너 2 : 위·대장내시경
    hero3: "images/banner-3.webp",          // 메인 배너 3 : 프라이빗 1인 수액실

    doctorTae: "",      // 태기연 원장 프로필 (세로형 권장)
    doctorKang: "",     // 강은혜 원장 프로필 (세로형 권장)

    centerSedation: "", // 특화센터 - 수면내시경
    centerCo2: "",      // 특화센터 - 무통 대장내시경
    centerPolyp: "",    // 특화센터 - 당일 용종절제
    ivDrip: "",         // 특화센터 - 맞춤 수액 10종

    endoRoom: "",       // 내시경실
    endoClean: "",      // 오픈 소독실
    ivRoom: "",         // 1인 수액실 전경
    ivBed: "",          // 템퍼 VIP 베드
    ivRest: "",         // 수액실 휴식 공간

    lobby: "",          // 로비
    waiting: "",        // 대기실
    exam: "",           // 진료실

    /* 아래는 받은 이미지로 이미 채워 둔 자리 */
    sedation: "images/dept-checkup.webp"  // 내시경센터 서브페이지
  }
};
