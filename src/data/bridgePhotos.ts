export interface LicensedBridgePhoto {
  title: string;
  imageUrl: string;
  commonsUrl: string;
  creator: string;
  license: string;
  licenseUrl: string;
  dateTaken: string;
  description: string;
}

const koshiBarragePhotos: LicensedBridgePhoto[] = [
  {
    title: 'Koshi Barrage control gates',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/KOSHI_BARRAGE.jpg/960px-KOSHI_BARRAGE.jpg',
    commonsUrl: 'https://commons.wikimedia.org/wiki/File:KOSHI_BARRAGE.jpg',
    creator: 'Sarbesh magdh',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    dateTaken: '2011-08-27',
    description: 'Image description: “56 doors controls the Koshi water.”',
  },
  {
    title: 'Sunset at Koshi Barrage',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Sunsetting_view.jpg/960px-Sunsetting_view.jpg',
    commonsUrl: 'https://commons.wikimedia.org/wiki/File:Sunsetting_view.jpg',
    creator: 'Mevishnu',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    dateTaken: '2018-10-13',
    description: 'Wikimedia Commons description identifies the site as Koshi Barrage.',
  },
  {
    title: 'Koshi Barrage, Saptari',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/%E0%A4%B8%E0%A4%AA%E0%A5%8D%E0%A4%A4%E0%A4%B0%E0%A5%80%E0%A4%AE%E0%A4%BE_%E0%A4%85%E0%A4%B5%E0%A4%B8%E0%A5%8D%E0%A4%A5%E0%A4%BF%E0%A4%A4_%E0%A4%95%E0%A5%8B%E0%A4%B6%E0%A5%80_%E0%A4%AC%E0%A5%8D%E0%A4%AF%E0%A4%BE%E0%A4%B0%E0%A5%87%E0%A4%9C.jpg/960px-%E0%A4%B8%E0%A4%AA%E0%A5%8D%E0%A4%A4%E0%A4%B0%E0%A5%80%E0%A4%AE%E0%A4%BE_%E0%A4%85%E0%A4%B5%E0%A4%B8%E0%A5%8D%E0%A4%A5%E0%A4%BF%E0%A4%A4_%E0%A4%95%E0%A5%8B%E0%A4%B6%E0%A5%80_%E0%A4%AC%E0%A5%8D%E0%A4%AF%E0%A4%BE%E0%A4%B0%E0%A5%87%E0%A4%9C.jpg',
    commonsUrl:
      'https://commons.wikimedia.org/wiki/File:%E0%A4%B8%E0%A4%AA%E0%A5%8D%E0%A4%A4%E0%A4%B0%E0%A5%80%E0%A4%AE%E0%A4%BE_%E0%A4%85%E0%A4%B5%E0%A4%B8%E0%A5%8D%E0%A4%A5%E0%A4%BF%E0%A4%A4_%E0%A4%95%E0%A5%8B%E0%A4%B6%E0%A5%80_%E0%A4%AC%E0%A5%8D%E0%A4%AF%E0%A4%BE%E0%A4%B0%E0%A5%87%E0%A4%9C.jpg',
    creator: 'Saroj Pandey',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    dateTaken: '2010-12-22',
    description: 'Wikimedia Commons description identifies the site as Koshi Barrage, Nepal.',
  },
];

export function getBridgePhotos(sourceRecordId: string): LicensedBridgePhoto[] {
  return sourceRecordId === '10/H001/075' ? koshiBarragePhotos : [];
}
