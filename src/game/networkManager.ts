import { computeHazardEvadeVector, getRealmConfig, vectorToDirection4 } from './rules';
import type {
  BossTelegraph,
  ChatMessage,
  LocalPlayerSyncPayload,
  PlayableZoneId,
  RemotePlayerState,
  SectId,
  SkillId,
  Vec2,
} from './types';
import { getZoneConfig } from './zoneConfig';

export interface WorldNetworkContext {
  bossAlive: boolean;
  bossPosition: Vec2;
  activeMonsters: Array<{ id: string; x: number; y: number }>;
  bossTelegraphs?: BossTelegraph[];
  resourcePositions?: Vec2[];
}

/**
 * Clean transport contract so the simulated multiplayer layer can be replaced
 * with Firebase Realtime Database (e.g. /zones/{zoneId}/players & /chat)
 * without changing a single line of engine.ts or React UI.
 */
export interface INetworkTransport {
  connect(localPlayerId: string, localPlayerName: string): void;
  disconnect(): void;
  switchZone(zoneId: PlayableZoneId): void;
  pushLocalState(payload: LocalPlayerSyncPayload): void;
  broadcastChat(sender: string, senderRealm: string, text: string): void;
  broadcastSystem(channel: 'system' | 'boss', text: string): void;
  damageRemotePlayer(playerId: string, amount: number): boolean;
  step(dt: number, ctx: WorldNetworkContext): void;
  getRemotePlayers(): RemotePlayerState[];
  getChatHistory(): ChatMessage[];
}

interface SimulatedBotConfig {
  id: string;
  name: string;
  sectId: SectId;
  realmLevel: number;
  robeTheme: RemotePlayerState['robeTheme'];
  role: 'meditator' | 'farmer' | 'boss_hunter';
  offsetFromSafe: Vec2;
  offsetFromFarm: Vec2;
  phrasesByZone: Record<PlayableZoneId, string[]>;
}

const SIMULATED_BOTS: SimulatedBotConfig[] = [
  {
    id: 'bot_1',
    name: 'Bạch Vân Kiếm Tôn',
    sectId: 'sword',
    realmLevel: 3,
    robeTheme: 'azure',
    role: 'boss_hunter',
    offsetFromSafe: { x: -115, y: 78 },
    offsetFromFarm: { x: -120, y: -120 },
    phrasesByZone: {
      thanh_van_chau: [
        'Huyết Ma Long sắp hồi sinh, anh em tập hợp Cổ Kiếm Đàn!',
        'Kiếm ý thông thiên — Vạn Kiếm Quy Tông!',
        'Bến Linh Chu phía Tây đã mở tuyến sang cả Xích Hỏa Hoang Mạc và Vạn Độc Đầm Lầy!',
      ],
      huyen_bang_coc: [
        'Băng Phượng tại Hàn Băng Tế Đàn phía Bắc cực mạnh, anh em lên hợp lực!',
        'Tinh thể băng nơi đây tụ linh khí rất dồi dào!',
        'Kiếm ý phá băng — Vạn Kiếm Quy Tông!',
      ],
      xich_hoa_hoang_mac: [
        'Hỏa Kỳ Lân tại Hỏa Thần Đàn lao húc để lại vệt lửa rất rát, nhớ Thuấn Bộ né!',
        'Ngự Kiếm Phi Hành bay thẳng qua sông dung nham quá đã!',
        'Anh em tập hợp săn Hỏa Kỳ Lân lấy Linh Thạch nào!',
      ],
      van_doc_dam_lay: [
        'Cửu U Độc Xà Vương phun độc hình nón rộng lắm, đứng lệch sang bên nhé!',
        'Chướng khí Vạn Độc Đầm Lầy nặng thật, cẩn thận mấy vũng độc xanh!',
        'Kiếm quang phá độc — hợp lực trảm Độc Xà Vương!',
      ],
      loi_minh_son_mach: [
        'Cửu Thiên Lôi Đế Thú sắp giáng Lôi Quang hình chữ thập, nhớ Thuấn Bộ né ngay!',
        'Đứng giữa Lôi Minh Sơn Mạch cảm nhận Lôi Ý Hóa Thần thật sảng khoái!',
        'Ngự Kiếm Phi Hành bay thẳng qua khe núi sương mù lên Lôi Đế Đàn nhanh cực!',
      ],
      u_minh_co_thanh: [
        'U Minh Quỷ Vương thả U Minh Xích Sắt trói chân, thấy 4 vòng tròn đỏ là lướt ra ngay!',
        'Đạo hữu cảnh giới Luyện Hư tập hợp Diêm La Đàn phía Bắc nào!',
        'Vượt Cầu Nại Hà qua Sông Vong Xuyên nhớ cẩn thận bầy Âm Binh Kiếm Sĩ!',
      ],
    },
  },
  {
    id: 'bot_2',
    name: 'Lãnh Nguyệt Tiên Tử',
    sectId: 'thunder',
    realmLevel: 2,
    robeTheme: 'violet',
    role: 'meditator',
    offsetFromSafe: { x: -136, y: 68 },
    offsetFromFarm: { x: 0, y: 0 },
    phrasesByZone: {
      thanh_van_chau: [
        'Ngồi Tọa Thiền trong Tụ Linh Trận Quảng Trường hồi linh lực siêu nhanh~',
        'Tàng Kinh Các 3 tầng và Lò Đan đồng trước Luyện Đan Các đẹp quá!',
        'Ai muốn test DPS 3 phái cứ đánh thẳng vào Thạch Bi Thí Luyện bên cạnh nhé!',
      ],
      huyen_bang_coc: [
        'Tuyết rơi ở Hàn Băng Điện đẹp quá, tọa thiền tĩnh tâm thật tuyệt~',
        'Lôi Cầu Truy Kích đánh Băng Lang rất hiệu quả đó các đạo hữu!',
        'Linh Chu đỗ ngay Bến Tuyết Cảng phía Tây để đi khắp 4 châu đấy.',
      ],
      xich_hoa_hoang_mac: [
        'Hỏa Thần Điện giữa biển cát đỏ cam uy nghiêm quá~',
        'Lôi Tu thả Cửu Thiên Thần Lôi đốt sạch bầy Hỏa Sư cực nhanh!',
        'Ngoài bãi cát có nhiều Xích Hỏa Linh Thảo và Mỏ Viêm Tinh nhớ thu thập nhé!',
      ],
      van_doc_dam_lay: [
        'Đèn lồng xanh trước Vạn Độc Môn và nấm phát sáng nhìn ma mị thật~',
        'Cẩn thận đừng giẫm vào hồ độc sủi bọt, đi trên cầu gỗ hoặc bay phi kiếm qua nhé!',
        'U Minh Độc Thảo mọc đầy quanh đầm lầy, thu thập lên Tu Vi nhanh lắm!',
      ],
      loi_minh_son_mach: [
        'Lôi Thần Điện mái ngói tím viền vàng cùng hàng Cột Dẫn Lôi phóng tia điện đẹp quá~',
        'Cảnh giới Hóa Thần tụ linh khí dưới tán Tử Lôi Mộc hồi lực cực nhanh!',
        'Ghé Lôi Tinh Trưởng Lão mua đan dược rồi ra khai thác Mỏ Lôi Tinh Thạch nhé!',
      ],
      u_minh_co_thanh: [
        'Hoa Bỉ Ngạn đỏ rực hai bên bờ Sông Vong Xuyên đẹp mà lạnh sống lưng quá~',
        'Đàn Quạ Đêm đậu gần U Minh Thành Môn, đi lại gần là chúng vỗ cánh bay ngay!',
        'Diêm La Cổ Điện mái đen viền xanh ngọc uy nghiêm đúng chuẩn cổ thành Luyện Hư!',
      ],
    },
  },
  {
    id: 'bot_3',
    name: 'Huyết Sát Ma Quân',
    sectId: 'blade',
    realmLevel: 2,
    robeTheme: 'crimson',
    role: 'boss_hunter',
    offsetFromSafe: { x: 145, y: 82 },
    offsetFromFarm: { x: -240, y: -80 },
    phrasesByZone: {
      thanh_van_chau: [
        'Huyết Sát Đao Môn chém một đao rung chuyển Cổ Kiếm Đàn!',
        'Vừa test Đại Đao lên Thạch Bi Thí Luyện, DPS nhảy vọt luôn!',
        'Bật Bá Thể Xung Phong rồi né vùng đỏ của Boss ra anh em!',
      ],
      huyen_bang_coc: [
        'Hàn khí của Băng Phượng rát thật, mở Huyết Ma Lãnh Địa lên anh em!',
        'Băng Lang vùng này rớt nhiều Linh Thạch hơn Rừng Trúc hẳn!',
        'Ai dám tỷ thí Đồ Sát với Đại Đao của ta không?',
      ],
      xich_hoa_hoang_mac: [
        'Lửa của Hỏa Kỳ Lân gặp Huyết Ma Cổ Thần Pháp Tướng chỉ có tắt điện!',
        'Đao Tu tank Hỏa Sư ở tàn tích cổ thành bao trâu!',
        'Né mưa thiên thạch lửa ở Hỏa Thần Đàn ra anh em ơi!',
      ],
      van_doc_dam_lay: [
        'Huyết Sát Cuồng Đao chém tan bầy Độc Nhện Đầm Lầy!',
        'Cửu U Độc Xà Vương rớt hàng trăm Linh Thạch, xông lên!',
        'Bật Kim Quang Hộ Thể Phù rồi lao vào xả sát thương!',
      ],
      loi_minh_son_mach: [
        'Cửu Thiên Lôi Đế Thú dưới 50% máu sẽ bung bão điện, anh em Thuấn Bộ thoát vòng!',
        'Huyết Sát Đao Môn chém tan bầy Lôi Viên ở Lôi Minh Sơn Mạch!',
        'Mở Huyết Ma Cổ Thần Pháp Tướng đối chọi Tử Lôi của Lôi Đế Thú nào!',
      ],
      u_minh_co_thanh: [
        'U Minh Quỷ Vương nộ khí sẽ dịch chuyển về tâm đàn nổ xoắn ốc, canh nhịp mà né!',
        'Đại Đao chém vỡ giáp Âm Binh Kiếm Sĩ ở U Minh Cổ Thành bao phê!',
        'Xông lên Diêm La Đàn đoạt kho báu Luyện Hư nào anh em!',
      ],
    },
  },
  {
    id: 'bot_4',
    name: 'Thanh Trúc Đạo Nhân',
    sectId: 'sword',
    realmLevel: 1,
    robeTheme: 'emerald',
    role: 'farmer',
    offsetFromSafe: { x: 165, y: 95 },
    offsetFromFarm: { x: -160, y: 90 },
    phrasesByZone: {
      thanh_van_chau: [
        'Map mở rộng 6000x4500 chạy Ngự Kiếm Phi Hành bao thoáng luôn!',
        'Nhớ thu thập Linh Thảo và Mỏ Linh Thạch rải rác trong Rừng Trúc nhé.',
        'Lò Rèn ở Luyện Khí Đường bốc tàn lửa nhìn cực chất!',
      ],
      huyen_bang_coc: [
        'Đàn Băng Lang ở Băng Lâm Tuyết Nguyên đông thật, farm tu vi nhanh quá!',
        'Hàn Băng Tinh Khôi hơi trâu, giữ khoảng cách rồi xả kiếm nhé.',
        'Bến Linh Chu ở ngay phía Tây nếu cần bay sang Xích Hỏa Hoang Mạc.',
      ],
      xich_hoa_hoang_mac: [
        'Dung Nham Pháp Sư bắn cầu lửa xa lắm, áp sát dọn nó trước nhé!',
        'Mỏ Viêm Tinh Linh Thạch bên bờ sông dung nham cho rất nhiều Linh Thạch!',
        'Sương cát sa mạc và Hỏa Tước bay trên trời sống động thật!',
      ],
      van_doc_dam_lay: [
        'Hoa Ăn Thịt Phun Độc tầm bắn xa, né đạn độc rồi áp sát chém!',
        'Mấy chú Cóc Linh và Chuồn Chuồn Độc quanh nấm phát sáng thú vị ghê!',
        'Bích Ngọc Linh Thạch ở đây cho thưởng cao hơn các khu trước nhiều!',
      ],
      loi_minh_son_mach: [
        'Mỏ Lôi Tinh Thạch và Tử Lôi Linh Thảo ở đây cho thưởng Hóa Thần cực hậu hĩnh!',
        'Lôi Pháp Khôi Lỗi bắn tia sét thẳng tốc độ cao lắm, né ngang rồi áp sát!',
        'Linh Hồ Lôi Điện chạy quanh cột đá và Lôi Ưng bay trên cao nhìn sống động quá!',
      ],
      u_minh_co_thanh: [
        'U Minh Thảo và Mỏ Hồn Tinh Thạch rải rác quanh thành cổ rất dễ thu thập!',
        'Cẩn thận U Hồn Pháp Sư lơ lửng bắn chuỗi cầu Quỷ Hỏa bay uốn lượn nhé!',
        'Đàn Bướm U Hỏa lượn quanh thảm Bỉ Ngạn Hoa bờ Sông Vong Xuyên đẹp thật!',
      ],
    },
  },
  {
    id: 'bot_5',
    name: 'Lôi Đình Cuồng Khách',
    sectId: 'thunder',
    realmLevel: 2,
    robeTheme: 'violet',
    role: 'boss_hunter',
    offsetFromSafe: { x: 88, y: 128 },
    offsetFromFarm: { x: 180, y: -60 },
    phrasesByZone: {
      thanh_van_chau: [
        'Kiếm Trủng trên đường lên Cổ Kiếm Đàn đầy cổ kiếm tỏa kiếm khí ngầu quá!',
        'Phường Thị Vạn Bảo Lâu đèn lồng sáng rực cả góc trấn!',
        'Lên Cổ Kiếm Đàn hợp lực trảm Yêu Vương nào!',
      ],
      huyen_bang_coc: [
        'Gọi Cửu Thiên Thần Lôi phá lớp băng của Băng Phượng cực đã tay!',
        'Lên Hàn Băng Tế Đàn săn Băng Phượng nào anh em!',
        'Mấy chú Tuyết Hồ ở Huyền Băng Cốc dễ thương quá!',
      ],
      xich_hoa_hoang_mac: [
        'Cửu Tiêu Lôi Thần Pháp Tướng giáng sét xuống Hỏa Thần Đàn cực đã mắt!',
        'Hỏa Sư lao tới nhanh lắm, thả Định Thân Phù khóa chân nó lại!',
        'Qua cầu đá cổ phía Đông có rất nhiều bãi quái và mỏ khoáng!',
      ],
      van_doc_dam_lay: [
        'Lôi Trì Lãnh Địa đốt sạch chướng khí ở Cửu U Độc Đàn!',
        'Thấy Cửu U Độc Xà Vương hiện vòng đỏ thì lướt Thuấn Bộ ngay!',
        'Vạn Độc Đầm Lầy đúng chuẩn địa bàn Nguyên Anh, thưởng cực hậu hĩnh!',
      ],
      loi_minh_son_mach: [
        'Lôi Minh Sơn Mạch đúng thánh địa của Cửu Tiêu Lôi Tông chúng ta!',
        'Nhìn 2 Cột Dẫn Lôi phóng tia điện nối liền nhau dọc cầu đá kìa, quá chất!',
        'Cùng gọi Cửu Tiêu Lôi Thần Pháp Tướng đấu sét với Cửu Thiên Lôi Đế Thú!',
      ],
      u_minh_co_thanh: [
        'Dùng Thiên Lôi Phá Tà đốt sạch âm khí ở U Minh Cổ Thành!',
        'Đứng lệch góc quạt đỏ trước mặt U Minh Quỷ Vương để né Hắc Ám Trảm Kích!',
        'Cảnh giới Luyện Hư đánh Boss ở Diêm La Đàn đã tay thật sự!',
      ],
    },
  },
  {
    id: 'bot_6',
    name: 'Tiểu Linh Nhi',
    sectId: 'sword',
    realmLevel: 1,
    robeTheme: 'jade',
    role: 'meditator',
    offsetFromSafe: { x: 128, y: 66 },
    offsetFromFarm: { x: 0, y: 0 },
    phrasesByZone: {
      thanh_van_chau: [
        'Ngồi thiền giữa Tụ Linh Trận Quảng Trường nhìn hào quang đẹp quá~',
        'Rìa bản đồ còn có cả mấy cửa hang Động Phủ phát sáng huyền bí nữa!',
        'Gặp Chưởng Môn Truyền Công trước Đại Điện để thử đủ 3 môn phái nha!',
      ],
      huyen_bang_coc: [
        'Huyền Băng Cốc mát lạnh, Tuyết Liên phát sáng lung linh quá~',
        'Nhớ ghé Hàn Tuyết Tiên Cô mua đan dược trước khi săn Băng Phượng nha!',
        'Lên Linh Chu bay sang Xích Hỏa Hoang Mạc hay Vạn Độc Đầm Lầy đều được!',
      ],
      xich_hoa_hoang_mac: [
        'Mấy bé Thằn Lằn Lửa chạy trên cát đỏ dễ thương quá đi~',
        'Nhớ ghé Viêm Đan Trưởng Lão ở Hỏa Thần Điện mua thêm đan dược nha!',
        'Sông dung nham sáng rực cả sa mạc luôn!',
      ],
      van_doc_dam_lay: [
        'Mấy cây nấm tím xanh khổng lồ phát sáng giữa đầm lầy đẹp lạ luôn~',
        'Nhớ đứng trên cầu gỗ khi băng qua hồ độc xanh nhé mọi người!',
        'Bích Độc Dược Sư trước Vạn Độc Môn có bán đầy đủ Hồi Xuân Đan đó!',
      ],
      loi_minh_son_mach: [
        'Cụm đá từ trường lơ lửng giữa sương mù núi Lôi Minh nhìn kỳ ảo quá~',
        'Mọi người nhớ đi trên cầu đá treo hoặc bật Ngự Kiếm bay qua khe vực nhé!',
        'Linh Chu ở Bến Lôi Cảng có thể bay thẳng sang U Minh Cổ Thành luôn đấy!',
      ],
      u_minh_co_thanh: [
        'Sương trắng với Ma Trơi xanh lơ lửng quanh Đèn Lồng U Hỏa nhìn ma mị quá~',
        'Nhớ ghé Vong Xuyên Dược Sư trước Diêm La Cổ Điện chuẩn bị đan dược nha!',
        'Qua cổng U Minh Thành Môn đi thẳng ra Cầu Nại Hà là sang bãi quái Đông Thành!',
      ],
    },
  },
  {
    id: 'bot_7',
    name: 'Viêm Đao Bá Chủ',
    sectId: 'blade',
    realmLevel: 2,
    robeTheme: 'amber',
    role: 'farmer',
    offsetFromSafe: { x: -86, y: 132 },
    offsetFromFarm: { x: 120, y: 110 },
    phrasesByZone: {
      thanh_van_chau: [
        'Liệt Hỏa Đao Mang quét sạch cả đàn Yêu Lang Rừng Trúc!',
        'Đao Tu vừa trâu vừa hút huyết, solo bãi quái cực nhàn!',
        'Toàn Phong Hỏa Đao gom quái chém cực đã tay!',
      ],
      huyen_bang_coc: [
        'Thanh Đại Đao rực lửa đốt tan băng tuyết ở Huyền Băng Cốc!',
        'Toàn Phong Hỏa Đao xoay giữa đàn Băng Lang bao phê!',
        'Đao Tu tank Băng Phượng phía trước, Lôi Tu với Kiếm Tu xả chiêu sau lưng nhé!',
      ],
      xich_hoa_hoang_mac: [
        'Xích Hỏa Hoang Mạc đúng đất diễn của Huyết Sát Đao Môn!',
        'Đập nát bầy Hỏa Sư quanh tàn tích cổ thành thôi!',
        'Thấy Mỏ Viêm Tinh thì bấm Thu Thập ngay, 30 giây sau lại mọc!',
      ],
      van_doc_dam_lay: [
        'Toàn Phong Hỏa Đao quét sạch Độc Nhện và Hoa Ăn Thịt!',
        'Cắm Tru Tiên Trấn Yêu Trận giữa bãi quái farm siêu nhanh!',
        'Đao Tu đứng tuyến đầu giữ Cửu U Độc Xà Vương, anh em xả chiêu đi!',
      ],
      loi_minh_son_mach: [
        'Bầy Lôi Viên đấm đất tạo sóng điện nhưng gặp Đao Tu vẫn phải quỳ!',
        'Farm quanh cụm đá từ trường vừa săn quái vừa đào Mỏ Lôi Tinh Thạch cực lời!',
        'Bật Bá Thể đứng tuyến đầu tank Cửu Thiên Lôi Đế Thú cho anh em xả chiêu!',
      ],
      u_minh_co_thanh: [
        'Âm Binh Kiếm Sĩ lướt chém nhanh đấy, phản đòn bằng Toàn Phong Hỏa Đao ngay!',
        'Đào Mỏ Hồn Tinh Thạch bên Cầu Nại Hà giàu Linh Thạch nhanh kinh khủng!',
        'Anh em Luyện Hư hợp lực hạ gục U Minh Quỷ Vương tại Diêm La Đàn nào!',
      ],
    },
  },
];

interface BotBrain {
  cfg: SimulatedBotConfig;
  state: RemotePlayerState;
  home: Vec2;
  waypoint: Vec2;
  aiTimer: number;
  skillCooldown: number;
  skillAnimTimer: number;
  dashTimer: number;
  dashCooldown: number;
  dashDir: Vec2;
  chatCooldown: number;
}

class SimulatedMultiplayerTransport implements INetworkTransport {
  private bots: BotBrain[] = [];
  private chatHistory: ChatMessage[] = [];
  private chatSeq = 1;
  private skillSeq = 1;
  private wasBossAlive = false;
  private currentZoneId: PlayableZoneId = 'thanh_van_chau';

  public connect(_localPlayerId: string, _localPlayerName: string): void {
    this.currentZoneId = 'thanh_van_chau';
    this.spawnBotsForZone('thanh_van_chau');

    this.chatHistory = [];
    this.broadcastSystem(
      'system',
      'Chào mừng đến Thanh Vân Châu! Có 7 đạo hữu Tam Đại Môn Phái đang tu luyện trực tuyến.'
    );
    this.pushChat(
      'Tiểu Linh Nhi',
      'Trúc Cơ',
      'world',
      'Gặp Chưởng Môn Truyền Công trước Đại Điện để chuyển thử Kiếm Tu, Lôi Tu & Đao Tu miễn phí nhé~',
      '#5eead4'
    );
    this.pushChat(
      'Bạch Vân Kiếm Tôn',
      'Nguyên Anh',
      'world',
      'Huyết Ma Long đang hiện thế tại Cổ Kiếm Đàn phía Bắc, anh em lên đánh Boss!',
      '#7dd3fc'
    );
  }

  public switchZone(zoneId: PlayableZoneId): void {
    this.currentZoneId = zoneId;
    this.wasBossAlive = false;
    this.spawnBotsForZone(zoneId);
    const cfg = getZoneConfig(zoneId);
    this.broadcastSystem(
      'system',
      `Linh Chu đã cập bến ${cfg.name} (${cfg.realmTier}). Có 7 đạo hữu đang tu luyện tại đây.`
    );
  }

  private spawnBotsForZone(zoneId: PlayableZoneId): void {
    const zc = getZoneConfig(zoneId);
    const highTierRealm =
      zoneId === 'loi_minh_son_mach'
        ? { level: 4, name: 'Hóa Thần', hpBonus: 540 }
        : zoneId === 'u_minh_co_thanh'
          ? { level: 4, name: 'Luyện Hư', hpBonus: 820 }
          : null;
    this.bots = SIMULATED_BOTS.map((cfg, idx) => {
      const effectiveLevel = highTierRealm ? highTierRealm.level : cfg.realmLevel;
      const realm = getRealmConfig(effectiveLevel);
      const maxHp = Math.round(
        (220 + realm.maxHpBonus + (highTierRealm ? highTierRealm.hpBonus : 0)) *
          (cfg.sectId === 'blade' ? 1.2 : 1)
      );
      const home =
        cfg.role === 'farmer'
          ? { x: zc.farmCenter.x + cfg.offsetFromFarm.x, y: zc.farmCenter.y + cfg.offsetFromFarm.y }
          : { x: zc.safeCenter.x + cfg.offsetFromSafe.x, y: zc.safeCenter.y + cfg.offsetFromSafe.y };
      const state: RemotePlayerState = {
        id: cfg.id,
        name: cfg.name,
        sectId: cfg.sectId,
        realmLevel: effectiveLevel,
        realmName: highTierRealm ? highTierRealm.name : realm.shortName,
        robeTheme: cfg.robeTheme,
        x: home.x,
        y: home.y,
        vx: 0,
        vy: 0,
        facing: 'down',
        animState: cfg.role === 'meditator' ? 'meditate' : 'idle',
        hp: maxHp,
        maxHp,
        pvpMode: cfg.id === 'bot_3' ? 'pk' : 'peace',
        chatBubble: null,
        chatBubbleTimer: 0,
        lastSkillId: null,
        lastSkillTarget: null,
        lastSkillSeq: 0,
        respawnTimer: 0,
      };
      return {
        cfg,
        state,
        home,
        waypoint: { ...home },
        aiTimer: 1.5 + idx * 0.7,
        skillCooldown: 2 + idx * 0.6,
        skillAnimTimer: 0,
        dashTimer: 0,
        dashCooldown: 0,
        dashDir: { x: 1, y: 0 },
        chatCooldown: 5 + idx * 3.5,
      };
    });
  }

  public disconnect(): void {
    this.bots = [];
  }

  public pushLocalState(_payload: LocalPlayerSyncPayload): void {
    // Firebase Realtime Database hook point (`/zones/{zoneId}/players/{uid}`).
  }

  public broadcastChat(sender: string, senderRealm: string, text: string): void {
    const clean = text.trim().slice(0, 90);
    if (!clean) return;
    this.pushChat(sender, senderRealm, 'world', clean, '#fef08a');
  }

  public broadcastSystem(channel: 'system' | 'boss', text: string): void {
    this.pushChat(
      channel === 'boss' ? 'Cảnh Báo Boss' : 'Hệ Thống',
      '',
      channel,
      text,
      channel === 'boss' ? '#fda4af' : '#99f6e4'
    );
  }

  public damageRemotePlayer(playerId: string, amount: number): boolean {
    const bot = this.bots.find((b) => b.state.id === playerId);
    if (!bot || bot.state.respawnTimer > 0) return false;
    bot.state.hp = Math.max(0, bot.state.hp - amount);
    if (bot.state.hp <= 0) {
      bot.state.animState = 'dead';
      bot.state.respawnTimer = 8;
      bot.state.chatBubble = 'Đạo hữu kiếm pháp cao cường!';
      bot.state.chatBubbleTimer = 3;
      const zc = getZoneConfig(this.currentZoneId);
      this.broadcastSystem('system', `${bot.state.name} bị trọng thương và trở về khu an toàn ${zc.name}.`);
      return true;
    }
    return false;
  }

  public step(dt: number, ctx: WorldNetworkContext): void {
    const zc = getZoneConfig(this.currentZoneId);
    if (ctx.bossAlive && !this.wasBossAlive) {
      const caller = this.bots[0];
      if (caller) {
        const msg = `Boss ${zc.bossName.split('·')[0].trim()} đã hiện thế ở phía Bắc! Lên thôi anh em!`;
        caller.state.chatBubble = msg;
        caller.state.chatBubbleTimer = 4.2;
        this.pushChat(
          caller.cfg.name,
          caller.state.realmName ?? getRealmConfig(caller.state.realmLevel).shortName,
          'world',
          msg,
          '#7dd3fc'
        );
      }
    }
    this.wasBossAlive = ctx.bossAlive;

    for (let i = 0; i < this.bots.length; i++) {
      const b = this.bots[i];
      const st = b.state;

      if (st.chatBubbleTimer > 0) {
        st.chatBubbleTimer -= dt;
        if (st.chatBubbleTimer <= 0) st.chatBubble = null;
      }

      if (st.respawnTimer > 0) {
        st.respawnTimer -= dt;
        st.vx = 0;
        st.vy = 0;
        if (st.respawnTimer <= 0) {
          st.hp = st.maxHp;
          st.x = zc.safeCenter.x + (i - 2.5) * 45;
          st.y = zc.safeCenter.y + 65;
          st.animState = 'idle';
        }
        continue;
      }

      b.aiTimer -= dt;
      b.skillCooldown = Math.max(0, b.skillCooldown - dt);
      b.skillAnimTimer = Math.max(0, b.skillAnimTimer - dt);
      b.dashCooldown = Math.max(0, b.dashCooldown - dt);
      b.chatCooldown -= dt;

      // 1. Active Thuấn Bộ evasion dash movement!
      if (b.dashTimer > 0) {
        b.dashTimer -= dt;
        const dashSpeed = 485;
        st.vx = b.dashDir.x * dashSpeed;
        st.vy = b.dashDir.y * dashSpeed;
        st.x = Math.max(80, Math.min(zc.width - 80, st.x + st.vx * dt));
        st.y = Math.max(80, Math.min(zc.height - 80, st.y + st.vy * dt));
        st.facing = vectorToDirection4(st.vx, st.vy, st.facing);
        st.animState = 'dash';
        if (b.dashTimer <= 0) {
          st.animState = 'idle';
        }
        continue;
      }

      // 2. Boss Red Telegraph Evasion: Bots automatically Thuấn Bộ out of Boss danger zones!
      const telegraphs = ctx.bossTelegraphs;
      if (telegraphs && telegraphs.length > 0) {
        const evade = computeHazardEvadeVector(st.x, st.y, telegraphs);
        if (evade) {
          if (b.dashCooldown <= 0) {
            b.dashDir = evade;
            b.dashTimer = 0.24;
            b.dashCooldown = 1.35;
            st.vx = evade.x * 485;
            st.vy = evade.y * 485;
            st.facing = vectorToDirection4(evade.x, evade.y, st.facing);
            st.animState = 'dash';
            if (!st.chatBubble && Math.random() < 0.38) {
              const callouts = ['Thuấn Bộ né chiêu!', 'Né vùng đỏ!', 'Cẩn thận Boss xả chiêu!'];
              st.chatBubble = callouts[i % callouts.length];
              st.chatBubbleTimer = 2.0;
            }
            continue;
          } else {
            // Dash on cooldown -> sprint quickly toward safety
            this.moveBotToward(st, st.x + evade.x * 90, st.y + evade.y * 90, 172, dt);
            continue;
          }
        }
      }

      if (b.chatCooldown <= 0) {
        b.chatCooldown = 14 + Math.random() * 14;
        const pool = b.cfg.phrasesByZone[this.currentZoneId];
        const phrase = pool[Math.floor(Math.random() * pool.length)];
        st.chatBubble = phrase;
        st.chatBubbleTimer = 3.8;
        this.pushChat(
          b.cfg.name,
          st.realmName ?? getRealmConfig(st.realmLevel).shortName,
          'world',
          phrase,
          b.cfg.robeTheme === 'crimson'
            ? '#fca5a5'
            : b.cfg.robeTheme === 'violet'
              ? '#d8b4fe'
              : b.cfg.robeTheme === 'azure'
                ? '#7dd3fc'
                : '#86efac'
        );
      }

      const shouldRaidBoss =
        ctx.bossAlive &&
        (b.cfg.role === 'boss_hunter' || (b.cfg.id === 'bot_5' && Math.sin(i + b.chatCooldown) > -0.2));

      let targetEnemy: Vec2 | null = null;
      if (shouldRaidBoss) {
        targetEnemy = ctx.bossPosition;
      } else if (b.cfg.role === 'farmer' || b.cfg.role === 'boss_hunter') {
        let bestDist = 540;
        for (const m of ctx.activeMonsters) {
          const d = Math.hypot(m.x - st.x, m.y - st.y);
          if (d < bestDist) {
            bestDist = d;
            targetEnemy = { x: m.x, y: m.y };
          }
        }
      }

      if (b.cfg.role === 'meditator' && !shouldRaidBoss) {
        const distHome = Math.hypot(b.home.x - st.x, b.home.y - st.y);
        if (distHome > 24) {
          this.moveBotToward(st, b.home.x, b.home.y, 125, dt);
        } else {
          st.vx = 0;
          st.vy = 0;
          st.facing = 'down';
          st.animState = 'meditate';
          st.hp = Math.min(st.maxHp, st.hp + 15 * dt);
        }
        continue;
      }

      if (targetEnemy) {
        const dx = targetEnemy.x - st.x;
        const dy = targetEnemy.y - st.y;
        const dist = Math.hypot(dx, dy);
        const preferredDist = shouldRaidBoss ? 132 + (i % 3) * 28 : 96;

        if (b.skillAnimTimer > 0) {
          st.vx = 0;
          st.vy = 0;
          st.facing = vectorToDirection4(dx, dy, st.facing);
          st.animState = 'skill';
          continue;
        }

        if (dist > preferredDist + 30) {
          let goalX = targetEnemy.x;
          let goalY = targetEnemy.y;
          if (shouldRaidBoss && st.y > zc.bossAltarCenter.y + 420 && Math.abs(st.x - zc.bossAltarCenter.x) > 150) {
            goalX = zc.bossAltarCenter.x;
            goalY = zc.bossAltarCenter.y + 480;
          }
          this.moveBotToward(st, goalX, goalY, 152, dt);
        } else {
          const orbitAng = Math.atan2(dy, dx) + (i % 2 === 0 ? 1.2 : -1.2);
          const strafeX = st.x + Math.cos(orbitAng) * 40;
          const strafeY = st.y + Math.sin(orbitAng) * 40;
          this.moveBotToward(st, strafeX, strafeY, 75, dt);
          st.facing = vectorToDirection4(dx, dy, st.facing);

          if (b.skillCooldown <= 0) {
            b.skillCooldown = 2.4 + Math.random() * 1.8;
            b.skillAnimTimer = 0.34;
            const skillChoice: SkillId =
              b.cfg.realmLevel >= 2 && Math.random() > 0.55 ? 'sword_rain' : 'swords';
            st.animState = 'skill';
            st.lastSkillId = skillChoice;
            st.lastSkillTarget = { x: targetEnemy.x, y: targetEnemy.y };
            st.lastSkillSeq = this.skillSeq++;
          }
        }
      } else {
        if (b.aiTimer <= 0 || Math.hypot(b.waypoint.x - st.x, b.waypoint.y - st.y) < 28) {
          b.aiTimer = 3.5 + Math.random() * 3;
          // Farmer bots occasionally visit nearby gatherable herb/ore nodes!
          if (
            b.cfg.role === 'farmer' &&
            ctx.resourcePositions &&
            ctx.resourcePositions.length > 0 &&
            Math.random() < 0.45
          ) {
            const pick = ctx.resourcePositions[(i * 3 + Math.floor(Math.random() * ctx.resourcePositions.length)) % ctx.resourcePositions.length];
            b.waypoint = { x: pick.x + (Math.random() - 0.5) * 32, y: pick.y + (Math.random() - 0.5) * 32 };
          } else {
            const base = b.cfg.role === 'farmer' ? zc.farmCenter : zc.bossAltarCenter;
            b.waypoint = {
              x: base.x + (Math.random() - 0.5) * 340,
              y: base.y + (Math.random() - 0.5) * 260,
            };
          }
        }
        this.moveBotToward(st, b.waypoint.x, b.waypoint.y, 120, dt);
      }
    }
  }

  private moveBotToward(
    st: RemotePlayerState,
    tx: number,
    ty: number,
    speed: number,
    dt: number
  ): void {
    const dx = tx - st.x;
    const dy = ty - st.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) {
      st.vx = 0;
      st.vy = 0;
      st.animState = 'idle';
      return;
    }
    st.vx = (dx / dist) * speed;
    st.vy = (dy / dist) * speed;
    st.x += st.vx * dt;
    st.y += st.vy * dt;
    st.facing = vectorToDirection4(st.vx, st.vy, st.facing);
    st.animState = 'run';
  }

  private pushChat(
    sender: string,
    senderRealm: string,
    channel: ChatMessage['channel'],
    text: string,
    color: string
  ): void {
    this.chatHistory.push({
      id: `chat_${this.chatSeq++}`,
      sender,
      senderRealm,
      channel,
      text,
      color,
      timestamp: Date.now(),
    });
    if (this.chatHistory.length > 26) {
      this.chatHistory.shift();
    }
  }

  public getRemotePlayers(): RemotePlayerState[] {
    return this.bots.map((b) => b.state);
  }

  public getChatHistory(): ChatMessage[] {
    return [...this.chatHistory];
  }
}

export class NetworkManager {
  private transport: INetworkTransport;

  constructor(transport?: INetworkTransport) {
    this.transport = transport ?? new SimulatedMultiplayerTransport();
  }

  public setTransport(transport: INetworkTransport): void {
    this.transport.disconnect();
    this.transport = transport;
  }

  public connect(localPlayerId: string, localPlayerName: string): void {
    this.transport.connect(localPlayerId, localPlayerName);
  }

  public switchZone(zoneId: PlayableZoneId): void {
    this.transport.switchZone(zoneId);
  }

  public disconnect(): void {
    this.transport.disconnect();
  }

  public syncLocalPlayer(payload: LocalPlayerSyncPayload): void {
    this.transport.pushLocalState(payload);
  }

  public sendChat(sender: string, senderRealm: string, text: string): void {
    this.transport.broadcastChat(sender, senderRealm, text);
  }

  public announceSystem(channel: 'system' | 'boss', text: string): void {
    this.transport.broadcastSystem(channel, text);
  }

  public applyPvpDamage(remotePlayerId: string, amount: number): boolean {
    return this.transport.damageRemotePlayer(remotePlayerId, amount);
  }

  public update(dt: number, ctx: WorldNetworkContext): void {
    this.transport.step(dt, ctx);
  }

  public getRemotePlayers(): RemotePlayerState[] {
    return this.transport.getRemotePlayers();
  }

  public getChatMessages(): ChatMessage[] {
    return this.transport.getChatHistory();
  }
}
