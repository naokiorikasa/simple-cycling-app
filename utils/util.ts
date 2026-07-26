/**
 * 経過時間を表示する
 * @param unixtime
 * @returns
 */
export const dispTimeSpan = (timespan: number) => {
  let sec = Math.floor(timespan / 1000);
  //let day = Math.floor(sec / 86400);
  let hour = Math.floor((sec % 86400) / 3600);
  let min = Math.floor((sec % 3600) / 60);
  let rem = sec % 60;
  // ZeroPadding
  let hour_s = ("00" + hour).slice(-2);
  let min_s = ("00" + min).slice(-2);
  let rem_s = ("00" + rem).slice(-2);

  //let frm = `${day}日${hour}時間${min}分${rem}秒`
  //let frm = `${hour}:${min}:${rem}`;
  let frm = `${hour_s}:${min_s}:${rem_s}`;

  return frm;
};

/**
 * 日時フォーマット
 * @param unixtime
 * @returns
 */
export const getDate = (unixtime: number) => {
  let dateTime = new Date(unixtime);

  // .toString()や.toLocaleDateString()、.toLocaleTimeStringでうまくいく
  // 以下、unixtime = 1567566215 でのサンプル
  // console.log(dateTime.toString()); // => Wed Sep 04 2019 12:03:35 GMT+0900 (日本標準時)
  // console.log(dateTime.toLocaleDateString()); // => 2019/9/4
  // console.log(dateTime.toLocaleDateString("ja-JP").slice(5)); // => 9/4
  // console.log(dateTime.toLocaleTimeString()); // => 12:03:35
  // console.log(dateTime.toLocaleTimeString("ja-JP")); // => 12:03:35
  // console.log(
  //   dateTime.getFullYear() +
  //     "/" +
  //     ("0" + (dateTime.getMonth() + 1)).slice(-2) +
  //     "/" +
  //     ("0" + dateTime.getDate()).slice(-2) +
  //     " " +
  //     ("0" + dateTime.getHours()).slice(-2) +
  //     ":" +
  //     ("0" + dateTime.getMinutes()).slice(-2) +
  //     ":" +
  //     ("0" + dateTime.getSeconds()).slice(-2) +
  //     "." +
  //     dateTime.getMilliseconds()
  // );
  // const yyyymmdd = new Intl.DateTimeFormat(undefined, {
  //   year: "numeric",
  //   month: "2-digit",
  //   day: "2-digit",
  //   hour: "2-digit",
  //   minute: "2-digit",
  //   second: "2-digit",
  //   fractionalSecondDigits: 3,
  // });
  // console.log(yyyymmdd.format(new Date()));

  return dateTime
    .toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    .replaceAll("/", "-")
    .concat(" ", dateTime.toLocaleTimeString("ja-JP", { hour12: false }));
};

/**
 * 速度変換（メートル毎秒 から キロメートル毎時）
 * @param speed
 */
export const chgSpeed = (speed: number) => {
  // 秒→時：1時間＝3600秒
  // m→Km：1000で割る
  return (speed * 3600) / 1000;
};
