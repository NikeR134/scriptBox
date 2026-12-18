const categories = [
  { id: "all", name: "Все скрипты", icon: "⌘" },
  { id: "character", name: "Движение персонажа", icon: "↗" },
  { id: "objects", name: "Движение объектов", icon: "⬡" },
  { id: "ui", name: "Интерфейс", icon: "▤" },
  { id: "inventory", name: "Инвентарь", icon: "▣" },
  { id: "interaction", name: "Взаимодействие", icon: "◎" },
  { id: "multiplayer", name: "Онлайн", icon: "◉" },
  { id: "shop", name: "Магазин", icon: "¤" },
  { id: "gameplay", name: "Игровая логика", icon: "✦" },
];

const scripts = [
  {
    id: "speed-pad", category: "character", title: "Площадка ускоряет игрока",
    description: "Когда персонаж наступает на площадку, его скорость временно увеличивается, а потом возвращается к прежней.",
    tags: ["скорость", "площадка", "касание", "WalkSpeed", "персонаж"], placement: "Script внутри площадки",
    setup: "Создай Part, включи Anchored и положи в него обычный Script.", difficulty: "Начальный",
    code: String.raw`local pad = script.Parent
local busy = {}
pad.Anchored = true
pad.CanCollide = true
pad.CanTouch = true
pad.Anchored = true
pad.CanTouch = true

pad.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local humanoid = character and character:FindFirstChildOfClass("Humanoid")
    local root = character and character:FindFirstChild("HumanoidRootPart")
    if not humanoid or not root or busy[character] then return end

    busy[character] = true
    local oldSpeed = humanoid.WalkSpeed
    humanoid.WalkSpeed = 28
    task.wait(3)

    if humanoid.Parent then
        humanoid.WalkSpeed = oldSpeed
    end
    busy[character] = nil
end)`,
  },
  {
    id: "jump-pad", category: "character", title: "Площадка подбрасывает вверх",
    description: "Когда игрок наступает на площадку, она сразу подбрасывает его вверх и на время усиливает прыжок.",
    tags: ["прыжок", "JumpPower", "пружина", "касание"], placement: "Script внутри площадки",
    setup: "Создай Part на карте, поставь Anchored = true, CanCollide = true и CanTouch = true. Положи обычный Script прямо внутрь площадки. При касании скрипт сразу подбрасывает игрока; затем на 2 секунды повышает силу его следующего прыжка. Для изменения подброса поменяй число 70 в AssemblyLinearVelocity.", difficulty: "Начальный",
    code: String.raw`local pad = script.Parent
local busy = {}
pad.Anchored = true
pad.CanCollide = true
pad.CanTouch = true

pad.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local humanoid = character and character:FindFirstChildOfClass("Humanoid")
    local root = character and character:FindFirstChild("HumanoidRootPart")
    if not humanoid or not root or busy[character] then return end

    busy[character] = true
    local oldUseJumpPower = humanoid.UseJumpPower
    local oldPower = humanoid.JumpPower
    humanoid.UseJumpPower = true
    humanoid.JumpPower = 90
    root.AssemblyLinearVelocity = Vector3.new(root.AssemblyLinearVelocity.X, 70, root.AssemblyLinearVelocity.Z)
    task.wait(2)

    if humanoid.Parent then
        humanoid.JumpPower = oldPower
        humanoid.UseJumpPower = oldUseJumpPower
    end
    busy[character] = nil
end)`,
  },
  {
    id: "moving-platform", category: "objects", title: "Платформа перевозит игрока туда и обратно",
    description: "Плавно двигает платформу между двумя точками и переносит стоящего на ней игрока вместе с ней.",
    tags: ["движение", "платформа", "TweenService", "объект", "игрок"], placement: "Script внутри Anchored Part-платформы",
    setup: "Создай одну широкую деталь платформы в Workspace. Включи Anchored, CanCollide и CanTouch. Положи обычный Script прямо внутрь платформы. Скрипт двигает её на 12 studs вперёд и возвращает; игрока, который стоит сверху, переносит вслед за платформой.", difficulty: "Начальный",
    code: String.raw`local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local platform = script.Parent
platform.Anchored = true
platform.CanCollide = true
platform.CanTouch = true
local startCFrame = platform.CFrame
local endCFrame = startCFrame * CFrame.new(0, 0, 12)
local tweenInfo = TweenInfo.new(2, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
local previousCFrame = platform.CFrame

-- Включает отслеживание касаний для GetTouchingParts.
platform.Touched:Connect(function() end)

-- Переноси персонажа только если он стоит сверху платформы.
RunService.Heartbeat:Connect(function()
    local currentCFrame = platform.CFrame
    local change = currentCFrame * previousCFrame:Inverse()
    local movedCharacters = {}

    for _, touchingPart in ipairs(platform:GetTouchingParts()) do
        local character = touchingPart:FindFirstAncestorOfClass("Model")
        local humanoid = character and character:FindFirstChildOfClass("Humanoid")
        local root = character and character:FindFirstChild("HumanoidRootPart")

        if humanoid and root and not movedCharacters[character] then
            local localRoot = previousCFrame:PointToObjectSpace(root.Position)
            local aboveTop = localRoot.Y >= platform.Size.Y / 2 - 0.5
                and localRoot.Y <= platform.Size.Y / 2 + humanoid.HipHeight + 3
            local insideTop = math.abs(localRoot.X) <= platform.Size.X / 2
                and math.abs(localRoot.Z) <= platform.Size.Z / 2

            if aboveTop and insideTop then
                movedCharacters[character] = true
                character:PivotTo(change * character:GetPivot())
            end
        end
    end

    previousCFrame = currentCFrame
end)

while true do
    local forward = TweenService:Create(platform, tweenInfo, { CFrame = endCFrame })
    forward:Play()
    forward.Completed:Wait()

    local back = TweenService:Create(platform, tweenInfo, { CFrame = startCFrame })
    back:Play()
    back.Completed:Wait()
end`,
  },
  {
    id: "coin-label", category: "ui", title: "Счётчик монет на экране",
    description: "Показывает число Coins в TextLabel и обновляет надпись, когда счёт меняется.",
    tags: ["интерфейс", "UI", "монеты", "TextLabel", "счётчик"], placement: "LocalScript внутри TextLabel",
    setup: "В StarterGui создай ScreenGui, внутри него TextLabel, а в TextLabel положи LocalScript. Нужен leaderstats с IntValue Coins.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")
local player = Players.LocalPlayer
local label = script.Parent

local leaderstats = player:WaitForChild("leaderstats")
local coins = leaderstats:WaitForChild("Coins")

local function updateLabel()
    label.Text = "Монеты: " .. coins.Value
end

updateLabel()
coins:GetPropertyChangedSignal("Value"):Connect(updateLabel)`,
  },
  {
    id: "coin-pickup", category: "interaction", title: "Подобрать монету и получить очко",
    description: "При касании персонажем монета исчезает, а к счёту игрока прибавляется 1.",
    tags: ["монета", "сбор", "касание", "Touched", "очки", "Coins"], placement: "Script внутри монеты",
    setup: "Создай в Workspace одну монету как Part или MeshPart. Включи Anchored и CanTouch, выключи CanCollide. Положи обычный Script внутрь монеты. Чтобы добавить очко, отдельно создай leaderstats с IntValue Coins в ServerScriptService. Без Coins монета всё равно исчезнет, но в Output появится предупреждение.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")
local coin = script.Parent
local collected = false
coin.Anchored = true
coin.CanCollide = false
coin.CanTouch = true

coin.Touched:Connect(function(hit)
    if collected then return end
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character then return end
    if not character:FindFirstChildOfClass("Humanoid") then return end

    local player = Players:GetPlayerFromCharacter(character)
    if not player then return end
    collected = true

    local stats = player:FindFirstChild("leaderstats")
    local coins = stats and stats:FindFirstChild("Coins")
    if coins and coins:IsA("IntValue") then
        coins.Value += 1
    else
        warn("Создай leaderstats и IntValue Coins для игрока")
    end

    coin.CanTouch = false
    coin:Destroy()
end)`,
  },
  {
    id: "door-button", category: "interaction", title: "Кнопка открывает и закрывает дверь",
    description: "Щелчок по отдельной кнопке открывает или закрывает простую дверь из одной детали.",
    tags: ["дверь", "кнопка", "ClickDetector", "нажатие", "взаимодействие"], placement: "Script внутри кнопки",
    setup: "В Workspace создай две отдельные детали: кнопку и одну деталь-дверь. В дверь включи Anchored = true. В кнопку добавь ClickDetector и обычный Script. Назови деталь-дверь Door. Если дверь состоит из Model, этот короткий пример к ней не подходит: он управляет только одной Part или MeshPart.", difficulty: "Начальный",
    code: String.raw`local button = script.Parent
local detector = button:WaitForChild("ClickDetector")
local door = workspace:WaitForChild("Door")
local isOpen = false
door.Anchored = true
button.CanQuery = true
detector.MaxActivationDistance = 64

detector.MouseClick:Connect(function()
    isOpen = not isOpen
    if isOpen then
        door.CanCollide = false
        door.Transparency = 0.6
    else
        door.CanCollide = true
        door.Transparency = 0
    end
end)`,
  },
  {
    id: "leaderstats", category: "gameplay", title: "Счёт Coins в списке игроков",
    description: "Создаёт для каждого игрока значение Coins, которое видно в стандартном списке игроков.",
    tags: ["монеты", "очки", "leaderstats", "счёт", "игрок"], placement: "Script в ServerScriptService",
    setup: "В ServerScriptService добавь обычный Script и вставь код. Имя leaderstats важно писать строчными буквами.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")

local function setupPlayer(player)
    local leaderstats = Instance.new("Folder")
    leaderstats.Name = "leaderstats"
    leaderstats.Parent = player

    local coins = Instance.new("IntValue")
    coins.Name = "Coins"
    coins.Value = 0
    coins.Parent = leaderstats
end

Players.PlayerAdded:Connect(setupPlayer)`,
  },
  {
    id: "death-floor", category: "gameplay", title: "Умереть при падении за карту",
    description: "Большая невидимая зона под трассой убивает персонажа. Roblox затем возрождает его у SpawnLocation.",
    tags: ["падение", "смерть", "лава", "Humanoid", "SpawnLocation", "паркур"], placement: "Script внутри нижней зоны",
    setup: "Создай большой Part в Workspace под трассой. Включи Anchored и CanTouch, выключи CanCollide. Для проверки оставь Transparency = 0.5. Положи обычный Script внутрь Part. Roblox автоматически возродит игрока после смерти, если автопоявление персонажей не отключено в другом скрипте.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")
local floor = script.Parent
floor.Anchored = true
floor.CanCollide = false
floor.CanTouch = true

floor.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local humanoid = character and character:FindFirstChildOfClass("Humanoid")
    if humanoid and humanoid.Health > 0 and Players:GetPlayerFromCharacter(character) then
        humanoid.Health = 0
    end
end)`,
  },
  {
    id: "checkpoint", category: "gameplay", title: "Точка возрождения-чекпоинт",
    description: "Когда игрок касается SpawnLocation-чекпоинта, он будет появляться у этой точки после смерти.",
    tags: ["чекпоинт", "возрождение", "SpawnLocation", "падение", "паркур"], placement: "Script внутри SpawnLocation",
    setup: "Создай SpawnLocation в Workspace, включи Neutral и Enabled. Положи в неё Script. Для точного результата отключи или убери другие SpawnLocation.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")
local checkpoint = script.Parent

checkpoint.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character then return end
    if not character:FindFirstChildOfClass("Humanoid") then return end

    local player = Players:GetPlayerFromCharacter(character)
    if player then
        player.RespawnLocation = checkpoint
    end
end)`,
  },
];

scripts.push(
  {
    id: "sprint-key", category: "character", title: "Бег на клавишу Shift",
    description: "Удерживай Shift, чтобы бежать быстрее. Когда клавишу отпустили, скорость вернётся.",
    tags: ["бег", "спринт", "Shift", "клавиатура", "скорость"], placement: "LocalScript в StarterPlayerScripts",
    setup: "В Explorer открой StarterPlayer > StarterPlayerScripts и добавь туда LocalScript (именно LocalScript, не Script). Запусти игру кнопкой Play. На компьютере удерживай левый или правый Shift. Скрипт работает с игровым персонажем, а не с Dummy в редакторе.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local player = Players.LocalPlayer
local normalSpeed = 16
local sprintSpeed = 26
local humanoid
local sprinting = false

local function onCharacter(character)
    humanoid = character:WaitForChild("Humanoid")
    normalSpeed = humanoid.WalkSpeed
    sprinting = false
end

player.CharacterAdded:Connect(onCharacter)
if player.Character then onCharacter(player.Character) end

local function isShift(input)
    return input.KeyCode == Enum.KeyCode.LeftShift or input.KeyCode == Enum.KeyCode.RightShift
end

UserInputService.InputBegan:Connect(function(input)
    if isShift(input) and not UserInputService:GetFocusedTextBox() and humanoid then
        sprinting = true
        humanoid.WalkSpeed = sprintSpeed
    end
end)
UserInputService.InputEnded:Connect(function(input)
    if isShift(input) and humanoid then
        sprinting = false
        humanoid.WalkSpeed = normalSpeed
    end
end)`,
  },
  {
    id: "heal-pad", category: "character", title: "Лечебная площадка",
    description: "Восстанавливает 25 здоровья, когда игрок касается площадки.",
    tags: ["здоровье", "лечение", "касание", "площадка"], placement: "Script внутри площадки",
    setup: "Создай Part и положи внутрь обычный Script.", difficulty: "Начальный",
    code: String.raw`local pad = script.Parent
local busy = {}

pad.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local humanoid = character and character:FindFirstChildOfClass("Humanoid")
    if not humanoid or busy[character] then return end

    busy[character] = true
    humanoid.Health = math.min(humanoid.MaxHealth, humanoid.Health + 25)
    task.wait(1)
    busy[character] = nil
end)`,
  },
  {
    id: "slow-pad", category: "character", title: "Липкая площадка замедляет",
    description: "На несколько секунд снижает скорость персонажа, который наступил на неё.",
    tags: ["замедление", "скорость", "касание", "ловушка"], placement: "Script внутри площадки",
    setup: "Создай Part и добавь обычный Script.", difficulty: "Начальный",
    code: String.raw`local pad = script.Parent
local busy = {}

pad.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local humanoid = character and character:FindFirstChildOfClass("Humanoid")
    if not humanoid or busy[character] then return end

    busy[character] = true
    local oldSpeed = humanoid.WalkSpeed
    humanoid.WalkSpeed = 6
    task.wait(3)
    if humanoid.Parent then humanoid.WalkSpeed = oldSpeed end
    busy[character] = nil
end)`,
  },
  {
    id: "teleport-pad", category: "character", title: "Телепорт между двумя площадками",
    description: "Переносит игрока с первой площадки на вторую и обратно, если он наступит на площадку назначения.",
    tags: ["телепорт", "перемещение", "касание", "TeleportA", "TeleportB"], placement: "Обычный Script внутри каждой площадки",
    setup: "В Workspace создай две детали Part и назови их точно TeleportA и TeleportB. Положи одинаковый обычный Script внутрь каждой детали. У обеих площадок включи Anchored, CanCollide и CanTouch. Проверь в режиме Play, наступая на площадки персонажем. Скрипт ставит игрока над площадкой, чтобы он не застрял внутри неё.", difficulty: "Начальный",
    code: String.raw`local pad = script.Parent
pad.Anchored = true
pad.CanCollide = true
pad.CanTouch = true

local destinationName = pad.Name == "TeleportA" and "TeleportB" or "TeleportA"
local destination = workspace:WaitForChild(destinationName)

pad.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local humanoid = character and character:FindFirstChildOfClass("Humanoid")
    local root = character and character:FindFirstChild("HumanoidRootPart")
    if not humanoid or not root or character:GetAttribute("TeleportCooldown") then return end

    character:SetAttribute("TeleportCooldown", true)
    root.AssemblyLinearVelocity = Vector3.zero
    root.AssemblyAngularVelocity = Vector3.zero
    character:PivotTo(destination.CFrame * CFrame.new(0, destination.Size.Y / 2 + 3, 0))
    task.delay(1, function()
        if character.Parent then
            character:SetAttribute("TeleportCooldown", false)
        end
    end)
end)`,
  },
  {
    id: "rotating-part", category: "objects", title: "Платформа плавно вращается",
    description: "Вращает закреплённый объект вокруг вертикальной оси.",
    tags: ["вращение", "платформа", "RunService", "объект"], placement: "Script внутри Part",
    setup: "Включи у детали Anchored и положи в неё обычный Script.", difficulty: "Средний",
    code: String.raw`local RunService = game:GetService("RunService")
local part = script.Parent
local speed = math.rad(45)

RunService.Heartbeat:Connect(function(deltaTime)
    part.CFrame = part.CFrame * CFrame.Angles(0, speed * deltaTime, 0)
end)`,
  },
  {
    id: "vanish-platform", category: "objects", title: "Платформа исчезает и возвращается",
    description: "После касания становится прозрачной, а через три секунды появляется снова.",
    tags: ["платформа", "исчезает", "возвращается", "касание", "паркур"], placement: "Script внутри платформы",
    setup: "Создай Part и добавь обычный Script.", difficulty: "Начальный",
    code: String.raw`local platform = script.Parent
local busy = false

platform.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character or not character:FindFirstChildOfClass("Humanoid") or busy then return end

    busy = true
    task.wait(0.5)
    platform.Transparency = 1
    platform.CanCollide = false
    task.wait(3)
    platform.Transparency = 0
    platform.CanCollide = true
    busy = false
end)`,
  },
  {
    id: "color-cycle", category: "objects", title: "Деталь меняет цвета",
    description: "По очереди перекрашивает объект в несколько ярких цветов.",
    tags: ["цвет", "эффект", "объект", "цикл"], placement: "Script внутри детали",
    setup: "Положи обычный Script внутрь Part.", difficulty: "Начальный",
    code: String.raw`local part = script.Parent
local colors = {
    Color3.fromRGB(255, 90, 90),
    Color3.fromRGB(255, 210, 70),
    Color3.fromRGB(90, 210, 170),
    Color3.fromRGB(100, 150, 255),
}
local index = 1

while true do
    part.Color = colors[index]
    index = index % #colors + 1
    task.wait(1)
end`,
  },
  {
    id: "falling-platform", category: "objects", title: "Платформа падает после шага",
    description: "Делает паузу после касания, затем отпускает платформу и возвращает её на место.",
    tags: ["падающая платформа", "паркур", "физика", "касание"], placement: "Script внутри платформы",
    setup: "Создай Part, включи Anchored и CanCollide, затем добавь Script.", difficulty: "Начальный",
    code: String.raw`local platform = script.Parent
local startPosition = platform.Position
local busy = false

platform.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character or not character:FindFirstChildOfClass("Humanoid") or busy then return end

    busy = true
    task.wait(0.5)
    platform.Anchored = false
    task.wait(3)
    platform.Anchored = true
    platform.AssemblyLinearVelocity = Vector3.zero
    platform.AssemblyAngularVelocity = Vector3.zero
    platform.Position = startPosition
    busy = false
end)`,
  },
  {
    id: "coin-screen", category: "ui", title: "Показать сообщение на экране",
    description: "При запуске игры выводит короткую подсказку в TextLabel интерфейса.",
    tags: ["интерфейс", "UI", "TextLabel", "сообщение", "подсказка"], placement: "LocalScript внутри TextLabel",
    setup: "Создай ScreenGui в StarterGui, добавь TextLabel и положи в него LocalScript.", difficulty: "Начальный",
    code: String.raw`local label = script.Parent

label.Text = "Собери монеты и дойди до финиша!"
label.TextScaled = true
label.Visible = true`,
  },
  {
    id: "countdown-label", category: "ui", title: "Таймер обратного отсчёта",
    description: "Показывает секунды в текстовой метке и сообщает, когда время закончилось.",
    tags: ["интерфейс", "UI", "таймер", "секунды", "TextLabel"], placement: "LocalScript внутри TextLabel",
    setup: "Создай TextLabel в StarterGui и положи внутрь LocalScript.", difficulty: "Начальный",
    code: String.raw`local label = script.Parent
local seconds = 30

while seconds >= 0 do
    label.Text = "Время: " .. seconds
    task.wait(1)
    seconds = seconds - 1
end

label.Text = "Время вышло!"`,
  },
  {
    id: "proximity-door", category: "interaction", title: "Дверь открывается рядом с игроком",
    description: "Показывает подсказку E и открывает дверь, когда игрок нажимает клавишу рядом.",
    tags: ["дверь", "ProximityPrompt", "клавиша E", "взаимодействие"], placement: "Script внутри двери",
    setup: "Добавь ProximityPrompt внутрь детали двери. Закрепи дверь через Anchored.", difficulty: "Начальный",
    code: String.raw`local door = script.Parent
local prompt = door:WaitForChild("ProximityPrompt")
local isOpen = false

prompt.ActionText = "Открыть"
prompt.KeyboardKeyCode = Enum.KeyCode.E

prompt.Triggered:Connect(function()
    isOpen = not isOpen
    door.CanCollide = not isOpen
    door.Transparency = isOpen and 0.6 or 0
    prompt.ActionText = isOpen and "Закрыть" or "Открыть"
end)`,
  },
  {
    id: "key-door", category: "interaction", title: "Ключ открывает дверь",
    description: "Когда игрок касается ключа, дверь исчезает и пропускает его.",
    tags: ["ключ", "дверь", "касание", "сбор", "открыть"], placement: "Script внутри ключа",
    setup: "Создай детали Key и Door в Workspace. Вставь Script в Key.", difficulty: "Начальный",
    code: String.raw`local key = script.Parent
local door = workspace:WaitForChild("Door")
local used = false

key.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character or not character:FindFirstChildOfClass("Humanoid") or used then return end

    used = true
    door.CanCollide = false
    door.Transparency = 0.7
    key:Destroy()
end)`,
  },
  {
    id: "click-color", category: "interaction", title: "Щелчок меняет цвет детали",
    description: "При нажатии мышью меняет деталь на следующий цвет в списке.",
    tags: ["нажатие", "мышь", "ClickDetector", "цвет", "кнопка"], placement: "Script и ClickDetector внутри Part",
    setup: "Добавь ClickDetector в Part, затем положи туда обычный Script.", difficulty: "Начальный",
    code: String.raw`local part = script.Parent
local click = part:WaitForChild("ClickDetector")
local colors = {"Bright red", "Bright blue", "Bright green"}
local index = 1

click.MouseClick:Connect(function()
    part.BrickColor = BrickColor.new(colors[index])
    index = index % #colors + 1
end)`,
  },
  {
    id: "touch-message", category: "interaction", title: "Вывести имя того, кто коснулся детали",
    description: "Проверяет касание и печатает имя игрока в окне Output.",
    tags: ["касание", "игрок", "имя", "Touched", "Output"], placement: "Script внутри детали",
    setup: "Положи Script внутрь детали. Открой View → Output, чтобы увидеть сообщения.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")
local part = script.Parent

part.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character then return end

    local player = Players:GetPlayerFromCharacter(character)
    if player then
        print(player.Name .. " коснулся детали")
    end
end)`,
  },
  {
    id: "win-pad", category: "gameplay", title: "Финиш сообщает о победе",
    description: "При касании финиша меняет его цвет и пишет имя победителя в Output.",
    tags: ["финиш", "победа", "паркур", "касание", "игрок"], placement: "Script внутри финишной детали",
    setup: "Создай финишную деталь и добавь в неё обычный Script.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")
local finish = script.Parent
local winners = {}

finish.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character or not character:FindFirstChildOfClass("Humanoid") then return end

    local player = Players:GetPlayerFromCharacter(character)
    if player and not winners[player] then
        winners[player] = true
        finish.BrickColor = BrickColor.new("Lime green")
        print(player.Name .. " дошёл до финиша!")
    end
end)`,
  },
  {
    id: "wins-stat", category: "gameplay", title: "Счётчик побед Wins",
    description: "Создаёт для игрока значение Wins в списке игроков.",
    tags: ["победы", "очки", "leaderstats", "счёт", "игрок"], placement: "Script в ServerScriptService",
    setup: "Создай Script в ServerScriptService. Для добавления побед меняй wins.Value в скрипте финиша.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")

Players.PlayerAdded:Connect(function(player)
    local leaderstats = player:FindFirstChild("leaderstats")
    if not leaderstats then
        leaderstats = Instance.new("Folder")
        leaderstats.Name = "leaderstats"
        leaderstats.Parent = player
    end

    local wins = Instance.new("IntValue")
    wins.Name = "Wins"
    wins.Value = 0
    wins.Parent = leaderstats
end)`,
  },
  {
    id: "random-coin", category: "gameplay", title: "Монета появляется в случайном месте",
    description: "Перемещает монету в случайное место внутри выбранной области карты.",
    tags: ["монета", "случайно", "появление", "перемещение", "CoinArea"], placement: "Script внутри монеты",
    setup: "В Workspace создай Part-область и назови её CoinArea. Сделай её большой, закрепи (Anchored) и поставь над картой. Можно сделать её прозрачной (Transparency = 1) и убрать столкновения (CanCollide = false). Положи монету-Part внутрь Workspace и добавь в неё обычный Script. Монета будет появляться в случайном месте над областью CoinArea.", difficulty: "Начальный",
    code: String.raw`local coin = script.Parent
local area = workspace:WaitForChild("CoinArea")
local random = Random.new()
coin.Anchored = true

while true do
    local x = random:NextNumber(-area.Size.X / 2, area.Size.X / 2)
    local z = random:NextNumber(-area.Size.Z / 2, area.Size.Z / 2)
    local localPosition = Vector3.new(x, area.Size.Y / 2 + coin.Size.Y / 2 + 0.2, z)
    coin.CFrame = area.CFrame * CFrame.new(localPosition)
    task.wait(4)
end`,
  },
  {
    id: "coin-respawn", category: "interaction", title: "Монета возвращается после сбора",
    description: "Монета исчезает, когда её подбирают, добавляет Coins и появляется снова через пять секунд.",
    tags: ["монета", "подбор", "возрождение", "таймер", "Coins", "касание"], placement: "Обычный Script внутри монеты",
    setup: "Создай одну монету-Part в Workspace. Включи Anchored, выключи CanCollide и оставь CanTouch включённым. Положи обычный Script внутрь монеты. Для счёта создай leaderstats с IntValue Coins. Время возврата меняется числом 5 в строке respawnSeconds.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")
local coin = script.Parent
local respawnSeconds = 5
local originalTransparency = coin.Transparency
local collected = false

coin.Anchored = true
coin.CanCollide = false
coin.CanTouch = true

coin.Touched:Connect(function(hit)
    if collected then return end
    local character = hit:FindFirstAncestorOfClass("Model")
    local humanoid = character and character:FindFirstChildOfClass("Humanoid")
    local player = character and Players:GetPlayerFromCharacter(character)
    if not humanoid or not player then return end

    collected = true
    coin.CanTouch = false
    coin.Transparency = 1

    local stats = player:FindFirstChild("leaderstats")
    local coins = stats and stats:FindFirstChild("Coins")
    if coins and coins:IsA("IntValue") then
        coins.Value += 1
    else
        warn("Создай leaderstats и IntValue Coins для игрока")
    end

    task.wait(respawnSeconds)
    if coin.Parent then
        coin.Transparency = originalTransparency
        coin.CanTouch = true
        collected = false
    end
end)`,
  },
  {
    id: "change-light", category: "objects", title: "Мигающий свет",
    description: "Включает и выключает PointLight через равные промежутки времени.",
    tags: ["свет", "эффект", "PointLight", "мигание"], placement: "Script внутри детали со светом",
    setup: "Добавь PointLight внутрь Part, затем добавь в Part обычный Script.", difficulty: "Начальный",
    code: String.raw`local light = script.Parent:WaitForChild("PointLight")

while true do
    light.Enabled = not light.Enabled
    task.wait(0.5)
end`,
  },
  {
    id: "sound-touch", category: "interaction", title: "Звук при касании",
    description: "Проигрывает звук, когда персонаж касается детали.",
    tags: ["звук", "касание", "Sound", "эффекты"], placement: "Script внутри детали со Sound",
    setup: "Добавь Sound в Part, укажи SoundId своего звука и положи рядом Script.", difficulty: "Начальный",
    code: String.raw`local part = script.Parent
local sound = part:WaitForChild("Sound")
local busy = false

part.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character or not character:FindFirstChildOfClass("Humanoid") or busy then return end

    busy = true
    sound:Play()
    task.wait(1)
    busy = false
end)`,
  },
  {
    id: "reset-button", category: "interaction", title: "Кнопка сбрасывает препятствие",
    description: "По нажатию мышью возвращает препятствие в начальное положение.",
    tags: ["кнопка", "сброс", "ClickDetector", "положение"], placement: "Script в кнопке, ClickDetector внутри неё",
    setup: "Назови объект ResetBlock и кнопку ResetButton. Добавь ClickDetector в кнопку.", difficulty: "Начальный",
    code: String.raw`local button = script.Parent
local click = button:WaitForChild("ClickDetector")
local block = workspace:WaitForChild("ResetBlock")
local startPosition = block.Position

click.MouseClick:Connect(function()
    block.Position = startPosition
    block.AssemblyLinearVelocity = Vector3.zero
end)`,
  },
  {
    id: "disappear-touch", category: "objects", title: "Деталь исчезает при касании",
    description: "Одноразовый блок пропадает, когда до него дотрагивается персонаж.",
    tags: ["исчезает", "касание", "блок", "Touched"], placement: "Script внутри детали",
    setup: "Положи обычный Script внутрь Part.", difficulty: "Начальный",
    code: String.raw`local part = script.Parent
local used = false

part.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character or not character:FindFirstChildOfClass("Humanoid") or used then return end

    used = true
    part.Transparency = 1
    part.CanCollide = false
end)`,
  },
  {
    id: "fall-respawn", category: "gameplay", title: "Уронная зона и возрождение",
    description: "Устанавливает здоровье персонажа на ноль при касании нижней зоны. Появление задаёт SpawnLocation.",
    tags: ["смерть", "урон", "падение", "возрождение", "SpawnLocation"], placement: "Script внутри нижней зоны",
    setup: "Создай Part под картой в Workspace, включи Anchored и CanTouch, выключи CanCollide. Положи обычный Script внутрь Part. Roblox автоматически возродит игрока после смерти, если автопоявление персонажей не отключено в другом скрипте.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")
local zone = script.Parent
zone.Anchored = true
zone.CanCollide = false
zone.CanTouch = true

zone.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local humanoid = character and character:FindFirstChildOfClass("Humanoid")
    if humanoid and humanoid.Health > 0 and Players:GetPlayerFromCharacter(character) then
        humanoid.Health = 0
    end
end)`,
  },
  {
    id: "fade-gate", category: "objects", title: "Преграда становится прозрачной",
    description: "Делает закреплённый блок полупрозрачным на несколько секунд и возвращает обратно.",
    tags: ["прозрачность", "преграда", "эффект", "касание"], placement: "Script внутри блока",
    setup: "Создай Part и добавь обычный Script внутрь.", difficulty: "Начальный",
    code: String.raw`local part = script.Parent
local busy = false

part.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character or not character:FindFirstChildOfClass("Humanoid") or busy then return end

    busy = true
    part.Transparency = 0.8
    part.CanCollide = false
    task.wait(3)
    part.Transparency = 0
    part.CanCollide = true
    busy = false
end)`,
  },
  {
    id: "play-sound-button", category: "interaction", title: "Кнопка запускает музыку",
    description: "Нажатие на кнопку включает Sound, добавленный в эту же деталь.",
    tags: ["кнопка", "музыка", "звук", "ClickDetector"], placement: "Script, Sound и ClickDetector внутри кнопки",
    setup: "Добавь Sound и ClickDetector в одну кнопку. У Sound укажи SoundId.", difficulty: "Начальный",
    code: String.raw`local button = script.Parent
local click = button:WaitForChild("ClickDetector")
local sound = button:WaitForChild("Sound")

click.MouseClick:Connect(function()
    if sound.IsPlaying then
        sound:Stop()
    else
        sound:Play()
    end
end)`,
  },
  {
    id: "touch-counter", category: "gameplay", title: "Считать касания детали",
    description: "Увеличивает число каждый раз, когда персонаж касается детали, и пишет итог в Output.",
    tags: ["счётчик", "касание", "число", "Output"], placement: "Script внутри детали",
    setup: "Вставь обычный Script и открой окно View → Output.", difficulty: "Начальный",
    code: String.raw`local part = script.Parent
local count = 0

part.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character or not character:FindFirstChildOfClass("Humanoid") then return end

    count = count + 1
    print("Касаний: " .. count)
end)`,
  },
  {
    id: "platform-bob", category: "objects", title: "Платформа поднимается и опускается",
    description: "Плавно двигает закреплённую платформу вверх и вниз.",
    tags: ["платформа", "вверх", "вниз", "TweenService", "движение"], placement: "Script внутри платформы",
    setup: "Включи Anchored. Чтобы изменить высоту, поменяй число 6.", difficulty: "Начальный",
    code: String.raw`local TweenService = game:GetService("TweenService")
local platform = script.Parent
local topPosition = platform.Position + Vector3.new(0, 6, 0)

local tween = TweenService:Create(
    platform,
    TweenInfo.new(2, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
    { Position = topPosition }
)

tween:Play()`,
  },
  {
    id: "touch-transparency", category: "interaction", title: "Касание включает невидимость",
    description: "Игрок касается переключателя, и другой объект становится прозрачным.",
    tags: ["невидимость", "прозрачность", "касание", "переключатель"], placement: "Script внутри переключателя",
    setup: "Назови объект InvisibleBlock и помести его в Workspace.", difficulty: "Начальный",
    code: String.raw`local switch = script.Parent
local block = workspace:WaitForChild("InvisibleBlock")
local invisible = false

switch.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character or not character:FindFirstChildOfClass("Humanoid") then return end

    invisible = not invisible
    block.Transparency = invisible and 1 or 0
    block.CanCollide = not invisible
end)`,
  },
  {
    id: "checkpoint-print", category: "gameplay", title: "Сообщить, что игрок нашёл чекпоинт",
    description: "Выводит имя игрока, который коснулся чекпоинта. Удобно для проверки трассы.",
    tags: ["чекпоинт", "паркур", "игрок", "касание", "Output"], placement: "Script внутри чекпоинта",
    setup: "Положи Script внутрь детали и проверь сообщения через View → Output.", difficulty: "Начальный",
    code: String.raw`local Players = game:GetService("Players")
local checkpoint = script.Parent
local reached = {}

checkpoint.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character or not character:FindFirstChildOfClass("Humanoid") then return end

    local player = Players:GetPlayerFromCharacter(character)
    if player and not reached[player] then
        reached[player] = true
        print(player.Name .. " нашёл чекпоинт!")
    end
end)`,
  },
);

function scriptCategoryLooksLikeUi(placement) {
  return /TextLabel|TextButton|ImageButton|Frame|ScreenGui|кнопк|ячейк|интерфейс|инвентар/i.test(placement);
}

function inferredPlacement(category, code) {
  if (category === "character") {
    if (/LocalPlayer|UserInputService|CurrentCamera/.test(code)) return "LocalScript в StarterPlayerScripts";
    if (/CharacterAdded|PlayerAdded/.test(code)) return "Script в ServerScriptService";
    if (/WaitForChild\(["']Humanoid["']\)/.test(code)) return "Script в StarterCharacterScripts";
    if (/Touched/.test(code)) return "Script внутри детали на карте";
  }
  if (category === "ui" || category === "inventory") {
    if (/LocalPlayer|LocalScript|\.Activated|MouseButton1Click|TextLabel|ImageButton|TextButton/.test(code)) {
      const target = /Image\s*=|\.Image\b/.test(code) ? "ImageButton" : /Activated|MouseButton1Click/.test(code) ? "TextButton" : /\.Text\s*=/.test(code) ? "TextLabel" : "ScreenGui";
      return `LocalScript внутри ${target}`;
    }
  }
  if (/LocalPlayer|UserInputService|CurrentCamera/.test(code)) return "LocalScript в StarterPlayerScripts";
  if (/PlayerAdded|OnServerEvent|ProcessReceipt|DataStoreService/.test(code)) return "Script в ServerScriptService";
  if (/ClickDetector|Touched|ProximityPrompt/.test(code)) return "Script внутри детали на карте";
  if (category === "objects") return "Script внутри детали на карте";
  return "Script в ServerScriptService";
}

function defaultSetup(placement, code) {
  if (/StarterCharacterScripts/i.test(placement)) return "В Explorer открой StarterPlayer > StarterCharacterScripts, нажми плюс и добавь указанный тип скрипта. Вставь код туда. Roblox добавит его в каждого нового персонажа, в том числе после возрождения.";
  if (/Character model/i.test(placement)) return "Для этого примера открой StarterPlayer > StarterCharacterScripts и добавь туда Script. Не клади его в случайную деталь карты: script.Parent здесь должен быть моделью персонажа.";
  if (/StarterPlayerScripts/i.test(placement)) return "В Explorer открой StarterPlayer > StarterPlayerScripts и добавь туда LocalScript. Он запускается для игрока и подходит для камеры, клавиш и локального интерфейса.";
  if (/ServerScriptService/i.test(placement)) return "В Explorer открой ServerScriptService, нажми плюс, добавь обычный Script и вставь код. Это серверное правило игры; LocalScript сюда не подходит.";
  if (/StarterGui/i.test(placement) || (/LocalScript/i.test(placement) && (scriptCategoryLooksLikeUi(placement)))) return "В Explorer открой StarterGui и создай ScreenGui. Создай указанный TextLabel, TextButton, ImageButton или Frame и положи LocalScript прямо внутрь элемента, которым он управляет.";
  if (/Script внутри|внутри (площадки|кнопки|монеты|детали|Part|платформы|двери|объекта|финиша|ключа)/i.test(placement)) return "Найди или создай нужный объект на карте в Workspace. В Explorer добавь скрипт внутрь именно этого объекта: код использует script.Parent как ссылку на него.";
  if (/LocalScript/i.test(placement)) return "В Explorer найди указанное место и добавь туда LocalScript. Он запускается на устройстве одного игрока; не заменяй его обычным Script.";
  if (/Script/i.test(placement)) return "В Explorer найди указанный объект или раздел, добавь внутрь обычный Script и вставь код. Для названий объектов соблюдай точное совпадение с кодом.";
  return "В Explorer найди место, указанное на карточке, добавь туда Script и вставь код. Если скрипт использует script.Parent, положи его внутрь объекта, которым он должен управлять.";
}

const addScript = (id, category, title, description, tags, code, placement, setup) => {
  const actualPlacement = placement || inferredPlacement(category, code);
  return { id, category, title, description, tags, placement: actualPlacement, setup: setup || defaultSetup(actualPlacement, code), difficulty: "Начальный", code };
};

scripts.push(
  addScript("extra-01", "character", "Установить обычную скорость", "Возвращает персонажу стандартную скорость ходьбы.", ["скорость", "WalkSpeed", "персонаж"], `local humanoid = script.Parent:WaitForChild("Humanoid")\nhumanoid.WalkSpeed = 16`, "Script в Character model", "Для постоянного правила положи Script в StarterCharacterScripts."),
  addScript("extra-02", "character", "Увеличить максимальное здоровье", "Устанавливает персонажу 150 единиц здоровья.", ["здоровье", "Humanoid", "персонаж"], `local humanoid = script.Parent:WaitForChild("Humanoid")\nhumanoid.MaxHealth = 150\nhumanoid.Health = 150`, "Script в StarterCharacterScripts"),
  addScript("extra-03", "character", "Запретить прыжок", "Отключает прыжки у персонажа.", ["прыжок", "Jumping", "персонаж"], `local humanoid = script.Parent:WaitForChild("Humanoid")\nhumanoid:SetStateEnabled(Enum.HumanoidStateType.Jumping, false)`, "Script в StarterCharacterScripts"),
  addScript("extra-04", "character", "Разрешить прыжок снова", "Включает прыжки, если другой скрипт их отключил.", ["прыжок", "Jumping", "персонаж"], `local humanoid = script.Parent:WaitForChild("Humanoid")\nhumanoid:SetStateEnabled(Enum.HumanoidStateType.Jumping, true)`, "Script в StarterCharacterScripts"),
  addScript("extra-05", "character", "Площадка лечит полностью", "Восстанавливает всё здоровье после касания площадки.", ["лечение", "здоровье", "касание"], `local pad = script.Parent\npad.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n local h = model and model:FindFirstChildOfClass("Humanoid")\n if h then h.Health = h.MaxHealth end\nend)`),
  addScript("extra-06", "character", "Заморозить персонажа на секунду", "На мгновение останавливает игрока, коснувшегося детали.", ["заморозка", "скорость", "касание"], `local pad = script.Parent\npad.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n local h = model and model:FindFirstChildOfClass("Humanoid")\n if not h then return end\n local old = h.WalkSpeed\n h.WalkSpeed = 0\n task.wait(1)\n if h.Parent then h.WalkSpeed = old end\nend)`),
  addScript("extra-07", "character", "Сбросить скорость при появлении", "Каждый новый персонаж начинает с заданной скоростью.", ["скорость", "персонаж", "появление"], `local Players = game:GetService("Players")\nPlayers.PlayerAdded:Connect(function(player)\n player.CharacterAdded:Connect(function(character)\n  character:WaitForChild("Humanoid").WalkSpeed = 16\n end)\nend)`, "Script в ServerScriptService"),
  addScript("extra-08", "character", "Увеличить высоту прыжка", "Задаёт высокий прыжок каждому игроку при появлении и после возрождения.", ["прыжок", "JumpPower", "персонаж"], `local Players = game:GetService("Players")

local function setJump(character)
    local humanoid = character:WaitForChild("Humanoid")
    humanoid.UseJumpPower = true
    humanoid.JumpPower = 70
end

local function watchPlayer(player)
    player.CharacterAdded:Connect(setJump)
    if player.Character then
        setJump(player.Character)
    end
end

Players.PlayerAdded:Connect(watchPlayer)
for _, player in Players:GetPlayers() do
    watchPlayer(player)
end`, "Script в ServerScriptService", "В Explorer открой ServerScriptService и добавь обычный Script. Число 70 в строке JumpPower задаёт силу прыжка. Для стандартного прыжка Roblox используй меньшее значение, например 50."),
  addScript("extra-09", "character", "Площадка включает высокий прыжок", "Касание временно включает JumpPower и повышает прыжок на две секунды.", ["прыжок", "площадка", "касание"], `local pad = script.Parent
local busy = {}
pad.Touched:Connect(function(hit)
 local m = hit:FindFirstAncestorOfClass("Model")
 local h = m and m:FindFirstChildOfClass("Humanoid")
 if not h or busy[m] then return end
 busy[m] = true
 local oldUseJumpPower = h.UseJumpPower
 local oldPower = h.JumpPower
 h.UseJumpPower = true
 h.JumpPower = 90
 task.wait(2)
 if h.Parent then
  h.JumpPower = oldPower
  h.UseJumpPower = oldUseJumpPower
 end
 busy[m] = nil
end)`, "Script внутри площадки"),
  addScript("extra-10", "character", "Вернуть камеру на персонажа", "Локальный скрипт снова направляет камеру на своего персонажа.", ["камера", "персонаж", "LocalScript"], `local player = game:GetService("Players").LocalPlayer\nlocal camera = workspace.CurrentCamera\nlocal function setCharacter(character)\n camera.CameraSubject = character:WaitForChild("Humanoid")\nend\nplayer.CharacterAdded:Connect(setCharacter)\nif player.Character then setCharacter(player.Character) end`, "LocalScript в StarterPlayerScripts"),
  addScript("extra-11", "character", "Сообщить, когда игрок появился", "Пишет имя игрока в Output после появления персонажа.", ["игрок", "появление", "Output"], `local Players = game:GetService("Players")\nPlayers.PlayerAdded:Connect(function(player)\n player.CharacterAdded:Connect(function()\n  print(player.Name .. " появился")\n end)\nend)`, "Script в ServerScriptService"),
  addScript("extra-12", "character", "Площадка меняет скорость на 20", "Настраивает темп персонажа при касании.", ["WalkSpeed", "скорость", "касание"], `script.Parent.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n local h = m and m:FindFirstChildOfClass("Humanoid")\n if h then h.WalkSpeed = 20 end\nend)`),
  addScript("extra-13", "objects", "Закрепить деталь скриптом", "Включает Anchored, чтобы объект не падал.", ["Anchored", "физика", "объект"], `local part = script.Parent\npart.Anchored = true`),
  addScript("extra-14", "objects", "Сделать деталь невидимой", "Скрывает деталь, но оставляет её на месте.", ["невидимость", "Transparency", "объект"], `local part = script.Parent\npart.Transparency = 1`),
  addScript("extra-15", "objects", "Показать деталь снова", "Возвращает видимость ранее скрытой детали.", ["видимость", "Transparency", "объект"], `local part = script.Parent\npart.Transparency = 0`),
  addScript("extra-16", "objects", "Разрешить проход сквозь объект", "Отключает столкновения с деталью.", ["CanCollide", "проход", "объект"], `local part = script.Parent\npart.CanCollide = false`),
  addScript("extra-17", "objects", "Включить столкновения объекта", "Делает деталь твёрдой для персонажа.", ["CanCollide", "столкновение", "объект"], `local part = script.Parent\npart.CanCollide = true`),
  addScript("extra-18", "objects", "Изменить размер детали", "Устанавливает ширину, высоту и глубину объекта.", ["размер", "Size", "объект"], `local part = script.Parent\npart.Size = Vector3.new(6, 1, 6)`),
  addScript("extra-19", "objects", "Изменить материал детали", "Делает поверхность детали металлической.", ["материал", "Metal", "объект"], `local part = script.Parent\npart.Material = Enum.Material.Metal`),
  addScript("extra-20", "objects", "Неоновые платформы", "Превращает деталь в яркую неоновую платформу.", ["неон", "Material", "платформа"], `local part = script.Parent\npart.Material = Enum.Material.Neon\npart.Color = Color3.fromRGB(70, 220, 190)`),
  addScript("extra-21", "objects", "Плавно поднять дверь TweenService", "Закреплённая дверь медленно поднимается за две секунды и плавно останавливается.", ["дверь", "TweenService", "открыть", "анимация"], `local TweenService = game:GetService("TweenService")
local door = script.Parent
door.Anchored = true

local target = {
    Position = door.Position + Vector3.new(0, door.Size.Y + 1, 0)
}
local tweenInfo = TweenInfo.new(2, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
local openTween = TweenService:Create(door, tweenInfo, target)
openTween:Play()`, "Script внутри Anchored детали-двери", "Положи обычный Script внутрь одной детали-двери (Part или MeshPart) и запусти Play. Скрипт сам включает Anchored и поднимает дверь на её высоту плюс 1 stud за 2 секунды. Измени 2, чтобы настроить длительность. Это открытие вверх; для двери, которая должна распахиваться на петлях, используй HingeConstraint."),
  addScript("extra-22", "objects", "Остановить все скорости объекта", "Останавливает линейное и вращательное движение незакреплённой детали.", ["остановить", "скорость", "физика"], `local part = script.Parent\npart.AssemblyLinearVelocity = Vector3.zero\npart.AssemblyAngularVelocity = Vector3.zero`),
  addScript("extra-23", "objects", "Случайный цвет детали", "Выбирает случайный цвет при запуске игры.", ["случайный", "цвет", "объект"], `local part = script.Parent\nlocal r = Random.new()\npart.Color = Color3.fromRGB(r:NextInteger(0, 255), r:NextInteger(0, 255), r:NextInteger(0, 255))`),
  addScript("extra-24", "objects", "Уменьшить прозрачность на касании", "Деталь становится полупрозрачной после прикосновения игрока.", ["прозрачность", "касание", "эффект"], `local part = script.Parent\npart.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n if m and m:FindFirstChildOfClass("Humanoid") then part.Transparency = 0.5 end\nend)`),
  addScript("extra-25", "objects", "Спрятать и показать лампу", "Переключает PointLight по щелчку.", ["свет", "PointLight", "ClickDetector"], `local click = script.Parent:WaitForChild("ClickDetector")\nlocal light = script.Parent:WaitForChild("PointLight")\nclick.MouseClick:Connect(function()\n light.Enabled = not light.Enabled\nend)`, "Script в детали с ClickDetector и PointLight"),
  addScript("extra-26", "objects", "Менять яркость света", "Постепенно меняет яркость PointLight.", ["свет", "яркость", "PointLight"], `local light = script.Parent:WaitForChild("PointLight")\nwhile true do\n light.Brightness = 1\n task.wait(1)\n light.Brightness = 5\n task.wait(1)\nend`),
  addScript("extra-27", "objects", "Переместить объект в точку", "Ставит деталь в заданные координаты карты.", ["Position", "переместить", "объект"], `local part = script.Parent\npart.Position = Vector3.new(0, 10, 0)`),
  addScript("extra-28", "objects", "Повернуть деталь на 90 градусов", "Поворачивает объект вокруг вертикальной оси.", ["поворот", "CFrame", "объект"], `local part = script.Parent\npart.CFrame = part.CFrame * CFrame.Angles(0, math.rad(90), 0)`),
  addScript("extra-29", "ui", "Показать здоровье персонажа", "Показывает текущее здоровье в TextLabel и обновляет его после урона, лечения и возрождения.", ["здоровье", "интерфейс", "TextLabel"], `local Players = game:GetService("Players")
local player = Players.LocalPlayer
local label = script.Parent

local function watch(character)
    local humanoid = character:WaitForChild("Humanoid")
    local function update()
        label.Text = "Здоровье: " .. math.ceil(humanoid.Health) .. " / " .. math.ceil(humanoid.MaxHealth)
    end

    humanoid.HealthChanged:Connect(update)
    humanoid:GetPropertyChangedSignal("MaxHealth"):Connect(update)
    update()
end

player.CharacterAdded:Connect(watch)
if player.Character then
    watch(player.Character)
end`, "LocalScript внутри TextLabel", "В StarterGui создай ScreenGui > TextLabel > LocalScript. Положи LocalScript прямо внутрь TextLabel; задай надписи размер и расположение. Имя TextLabel менять можно: скрипт обращается к нему через script.Parent."),
  addScript("extra-30", "ui", "Скрыть панель кнопкой", "Кнопка прячет или показывает Frame.", ["интерфейс", "кнопка", "Frame", "Visible"], `local button = script.Parent\nlocal panel = button.Parent:WaitForChild("Frame")\nbutton.Activated:Connect(function()\n panel.Visible = not panel.Visible\nend)`, "LocalScript в TextButton"),
  addScript("extra-31", "ui", "Закрыть окно интерфейса", "Скрывает родительский Frame после нажатия кнопки.", ["интерфейс", "закрыть", "кнопка"], `local button = script.Parent\nbutton.Activated:Connect(function()\n button.Parent.Visible = false\nend)`, "LocalScript в TextButton"),
  addScript("extra-32", "ui", "Кнопка меняет надпись", "Меняет текст кнопки при нажатии.", ["UI", "кнопка", "текст"], `local button = script.Parent\nbutton.Activated:Connect(function()\n button.Text = "Нажато!"\nend)`, "LocalScript в TextButton"),
  addScript("extra-33", "ui", "Счётчик нажатий кнопки", "Показывает, сколько раз игрок нажал TextButton.", ["интерфейс", "счётчик", "нажатие"], `local button = script.Parent\nlocal count = 0\nbutton.Activated:Connect(function()\n count = count + 1\n button.Text = "Нажато: " .. count\nend)`, "LocalScript в TextButton"),
  addScript("extra-34", "ui", "Показать имя игрока", "Выводит имя текущего игрока в TextLabel.", ["UI", "имя", "TextLabel", "игрок"], `local player = game:GetService("Players").LocalPlayer\nscript.Parent.Text = "Привет, " .. player.Name`, "LocalScript внутри TextLabel"),
  addScript("extra-35", "ui", "Показать время игры", "Считает секунды с момента запуска LocalScript.", ["таймер", "UI", "секунды"], `local label = script.Parent\nlocal seconds = 0\nwhile true do\n label.Text = "В игре: " .. seconds .. " сек."\n task.wait(1)\n seconds = seconds + 1\nend`, "LocalScript внутри TextLabel"),
  addScript("extra-36", "ui", "Показать сколько осталось жизней", "Обновляет подпись с числом жизней из IntValue.", ["жизни", "UI", "IntValue"], `local player = game:GetService("Players").LocalPlayer\nlocal lives = player:WaitForChild("Lives")\nlocal label = script.Parent\nlocal function update() label.Text = "Жизни: " .. lives.Value end\nupdate()\nlives.Changed:Connect(update)`, "LocalScript в TextLabel", "Создай IntValue с именем Lives внутри каждого Player."),
  addScript("extra-37", "ui", "Показать подсказку на старте", "Задаёт приветственный текст в экранной надписи.", ["подсказка", "UI", "текст"], `local label = script.Parent\nlabel.Visible = true\nlabel.Text = "Найди выход из лабиринта!"\ntask.wait(4)\nlabel.Visible = false`, "LocalScript в TextLabel"),
  addScript("extra-38", "ui", "Поменять цвет текста", "Меняет цвет надписи на бирюзовый.", ["UI", "цвет", "TextLabel"], `local label = script.Parent\nlabel.TextColor3 = Color3.fromRGB(70, 230, 190)`, "LocalScript внутри TextLabel"),
  addScript("extra-39", "ui", "Отключить кнопку после клика", "Защищает кнопку от повторных нажатий.", ["UI", "кнопка", "Activated"], `local button = script.Parent\nbutton.Activated:Connect(function()\n button.Active = false\n button.Text = "Готово"\nend)`, "LocalScript в TextButton"),
  addScript("extra-40", "ui", "Показать статус на несколько секунд", "Выводит текст, ждёт и очищает его.", ["UI", "сообщение", "TextLabel"], `local label = script.Parent\nlabel.Text = "Чекпоинт сохранён!"\ntask.wait(2)\nlabel.Text = ""`, "LocalScript в TextLabel"),
  addScript("extra-41", "interaction", "Открывать и закрывать дверь рядом", "Подойди к двери и нажми E: она плавно отъедет в сторону. Нажми E ещё раз, чтобы закрыть.", ["дверь", "ProximityPrompt", "E", "анимация"], `local TweenService = game:GetService("TweenService")
local door = script.Parent
local prompt = door:WaitForChild("ProximityPrompt")
door.Anchored = true
prompt.Enabled = true
prompt.MaxActivationDistance = 12
prompt.RequiresLineOfSight = false

local closedCFrame = door.CFrame
local openCFrame = closedCFrame * CFrame.new(door.Size.X + 1, 0, 0)
local isOpen = false
local isMoving = false
local tweenInfo = TweenInfo.new(0.8, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)

prompt.ActionText = "Открыть"
prompt.Triggered:Connect(function()
    if isMoving then return end
    isMoving = true
    local nextOpenState = not isOpen
    local target = nextOpenState and openCFrame or closedCFrame
    door.CanCollide = false

    local tween = TweenService:Create(door, tweenInfo, { CFrame = target })
    tween:Play()
    tween.Completed:Wait()

    isOpen = nextOpenState
    door.CanCollide = not isOpen
    prompt.ActionText = isOpen and "Закрыть" or "Открыть"
    isMoving = false
end)`, "Script и ProximityPrompt внутри одной детали-двери", "В Workspace создай дверь из одной детали Part или MeshPart и включи Anchored. Добавь ProximityPrompt и обычный Script внутрь двери. Игрок должен подойти и нажать E. Для движения двери оставь свободное место сбоку. Пример двигает одну деталь; сложная модель двери требует отдельной настройки."),
  addScript("extra-43", "interaction", "Собрать аптечку", "Аптечка лечит персонажа и исчезает после использования.", ["аптечка", "лечение", "сбор", "касание"], `local item = script.Parent\nitem.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n local h = m and m:FindFirstChildOfClass("Humanoid")\n if h then h.Health = math.min(h.MaxHealth, h.Health + 50); item:Destroy() end\nend)`),
  addScript("extra-44", "interaction", "Подобрать ключ и сообщить об этом", "Ключ исчезает, а сообщение появляется в Output.", ["ключ", "сбор", "касание", "Output"], `local key = script.Parent\nlocal used = false\nkey.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n local h = m and m:FindFirstChildOfClass("Humanoid")\n if h and not used then\n  used = true\n  print("Ключ найден!")\n  key:Destroy()\n end\nend)`),
  addScript("extra-45", "interaction", "Пружина срабатывает один раз", "Пружина меняет цвет при первом касании игрока.", ["пружина", "касание", "цвет"], `local part = script.Parent\nlocal used = false\npart.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n if m and m:FindFirstChildOfClass("Humanoid") and not used then\n  used = true\n  part.BrickColor = BrickColor.new("Bright green")\n end\nend)`),
  addScript("extra-46", "interaction", "Переключатель включает свет", "Касание переключателя включает или выключает лампу.", ["переключатель", "свет", "касание"], `local switch = script.Parent\nlocal light = switch:WaitForChild("PointLight")\nswitch.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n if m and m:FindFirstChildOfClass("Humanoid") then\n  light.Enabled = not light.Enabled\n end\nend)`),
  addScript("extra-47", "interaction", "Нажатие даёт очко", "ClickDetector начисляет игроку одно очко leaderstats.", ["кнопка", "очки", "ClickDetector", "leaderstats"], `local click = script.Parent:WaitForChild("ClickDetector")\nclick.MouseClick:Connect(function(player)\n local stats = player:FindFirstChild("leaderstats")\n local points = stats and stats:FindFirstChild("Coins")\n if points then points.Value = points.Value + 1 end\nend)`, "Script внутри детали с ClickDetector", "Создай leaderstats и IntValue Coins."),
  addScript("extra-48", "interaction", "Касание меняет цвет площадки", "Игрок наступает на площадку и окрашивает её в зелёный.", ["площадка", "цвет", "касание"], `local pad = script.Parent\npad.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n if m and m:FindFirstChildOfClass("Humanoid") then\n  pad.Color = Color3.fromRGB(80, 220, 120)\n end\nend)`),
  addScript("extra-49", "interaction", "Телепортировать на финиш", "Переносит коснувшегося игрока к детали Finish.", ["телепорт", "финиш", "касание"], `local pad = script.Parent\nlocal target = workspace:WaitForChild("Finish")\npad.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n if m and m:FindFirstChildOfClass("Humanoid") then\n  m:PivotTo(target.CFrame + Vector3.new(0, 3, 0))\n end\nend)`),
  addScript("extra-50", "interaction", "Подобрать звёздочку", "Звезда засчитывается игроку в Output и пропадает.", ["звезда", "сбор", "касание", "паркур"], `local star = script.Parent\nlocal claimed = false\nstar.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n local h = m and m:FindFirstChildOfClass("Humanoid")\n if h and not claimed then\n  claimed = true\n  print("Звезда собрана!")\n  star:Destroy()\n end\nend)`),
  addScript("extra-51", "interaction", "Включить звук при нажатии", "Кнопка запускает вложенный Sound.", ["звук", "кнопка", "ClickDetector"], `local button = script.Parent\nlocal click = button:WaitForChild("ClickDetector")\nlocal sound = button:WaitForChild("Sound")\nclick.MouseClick:Connect(function() sound:Play() end)`, "Script, Sound и ClickDetector внутри кнопки"),
  addScript("extra-52", "interaction", "Открыть ворота после касания кнопки", "Кнопка поднимает ворота, используя TweenService.", ["ворота", "кнопка", "TweenService"], `local TweenService = game:GetService("TweenService")\nlocal gate = workspace:WaitForChild("Gate")\nscript.Parent.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n if m and m:FindFirstChildOfClass("Humanoid") then\n  TweenService:Create(gate, TweenInfo.new(1), {Position = gate.Position + Vector3.new(0, 8, 0)}):Play()\n end\nend)`),
  addScript("extra-53", "interaction", "Подобрать предмет только один раз", "Защита не позволяет повторно сработать событию подбора.", ["сбор", "касание", "защита", "предмет"], `local item = script.Parent\nlocal collected = false\nitem.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n if m and m:FindFirstChildOfClass("Humanoid") and not collected then\n  collected = true\n  item:Destroy()\n end\nend)`),
  addScript("extra-54", "gameplay", "Добавить игроку жизни", "Создаёт IntValue Lives у каждого вошедшего игрока.", ["жизни", "игрок", "IntValue"], `local Players = game:GetService("Players")\nPlayers.PlayerAdded:Connect(function(player)\n local lives = Instance.new("IntValue")\n lives.Name = "Lives"\n lives.Value = 3\n lives.Parent = player\nend)`, "Script в ServerScriptService"),
  addScript("extra-55", "gameplay", "Добавить игроку победы", "При касании финиша прибавляет одну победу в leaderstats.", ["победа", "Wins", "финиш", "очки"], `local finish = script.Parent\nfinish.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n local h = m and m:FindFirstChildOfClass("Humanoid")\n if not h then return end\n local player = game:GetService("Players"):GetPlayerFromCharacter(m)\n local stats = player and player:FindFirstChild("leaderstats")\n local wins = stats and stats:FindFirstChild("Wins")\n if wins then wins.Value = wins.Value + 1 end\nend)`, "Script внутри финиша", "Создай leaderstats с IntValue Wins."),
  addScript("extra-56", "gameplay", "Короткое сообщение в Output", "Проверяет, запускается ли обычный Script.", ["print", "Output", "проверка"], `print("Скрипт работает!")`, "Обычный Script в Workspace или ServerScriptService"),
  addScript("extra-57", "gameplay", "Случайная награда Coins", "Выдаёт игроку случайное количество очков от 1 до 5.", ["награда", "Coins", "случайно", "очки"], `local random = Random.new()\nlocal coins = script.Parent\ncoins.Value = random:NextInteger(1, 5)`, "Script рядом с IntValue Coins", "Пример меняет значение IntValue Coins."),
  addScript("extra-58", "gameplay", "Объявить начало раунда", "Выводит сообщение о старте раунда после пяти секунд.", ["раунд", "таймер", "Output"], `task.wait(5)\nprint("Раунд начался!")`, "Script в ServerScriptService"),
  addScript("extra-59", "gameplay", "Обратный отсчёт в Output", "Считает пять секунд до начала события.", ["таймер", "обратный отсчёт", "раунд"], `for seconds = 5, 1, -1 do\n print("Старт через " .. seconds)\n task.wait(1)\nend\nprint("Старт!")`, "Script в ServerScriptService"),
  addScript("extra-60", "gameplay", "Уронная лава", "Убивает персонажа, который коснулся опасной детали.", ["лава", "смерть", "опасность", "касание"], `local lava = script.Parent\nlava.Touched:Connect(function(hit)\n local m = hit:FindFirstAncestorOfClass("Model")\n local h = m and m:FindFirstChildOfClass("Humanoid")\n if h then h.Health = 0 end\nend)`),
  addScript("extra-61", "gameplay", "Проверить, жив ли Humanoid", "Пишет в Output, жив ли персонаж в данный момент.", ["Humanoid", "здоровье", "проверка"], `local humanoid = script.Parent:WaitForChild("Humanoid")\nif humanoid.Health > 0 then\n print("Персонаж жив")\nelse\n print("Персонаж погиб")\nend`, "Script в модели персонажа"),
  addScript("extra-62", "gameplay", "Поставить всем игрокам одинаковое здоровье", "Устанавливает максимум здоровья игроку при каждом появлении.", ["здоровье", "игрок", "MaxHealth"], `local Players = game:GetService("Players")\nPlayers.PlayerAdded:Connect(function(player)\n player.CharacterAdded:Connect(function(character)\n  local h = character:WaitForChild("Humanoid")\n  h.MaxHealth = 100\n  h.Health = 100\n end)\nend)`, "Script в ServerScriptService"),
);

scripts.push(
  addScript("first-person-camera", "character", "Включить вид от первого лица", "Закрепляет камеру у глаз персонажа через CameraMode.LockFirstPerson. Игрок всё время смотрит от первого лица. Подходит для хоррора, шутера или игры с поиском предметов.", ["камера", "первое лицо", "вид от первого лица", "CameraMode", "LockFirstPerson"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nplayer.CameraMode = Enum.CameraMode.LockFirstPerson`, "LocalScript в StarterPlayerScripts", "В Explorer открой StarterPlayer → StarterPlayerScripts. Добавь туда LocalScript и вставь код. Чтобы вернуть обычную камеру, замени LockFirstPerson на Classic."),
  addScript("ui-coin-hud", "ui", "Показать Coins в HUD", "Выводит Coins из leaderstats в подпись на экране. Подойдёт для игры, где игрок собирает монеты и хочет сразу видеть свой счёт.", ["интерфейс", "HUD", "Coins", "leaderstats", "TextLabel"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nlocal label = script.Parent\nlocal coins = player:WaitForChild("leaderstats"):WaitForChild("Coins")\nlocal function update()\n label.Text = "Монеты: " .. coins.Value\nend\nupdate()\ncoins:GetPropertyChangedSignal("Value"):Connect(update)`, "LocalScript внутри TextLabel", "Создай TextLabel в StarterGui. На сервере заранее создай leaderstats с IntValue Coins."),
  addScript("ui-health-percent", "ui", "Показать здоровье в процентах", "Показывает здоровье персонажа числом от 0 до 100 процентов. Удобно для простого индикатора жизни в углу экрана.", ["интерфейс", "здоровье", "проценты", "Humanoid", "TextLabel"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nlocal label = script.Parent\nlocal function watch(character)\n local humanoid = character:WaitForChild("Humanoid")\n local function update()\n  local percent = math.floor(humanoid.Health / humanoid.MaxHealth * 100)\n  label.Text = "Здоровье: " .. percent .. "%"\n end\n update()\n humanoid.HealthChanged:Connect(update)\nend\nplayer.CharacterAdded:Connect(watch)\nif player.Character then watch(player.Character) end`, "LocalScript внутри TextLabel", "Помести TextLabel и LocalScript в StarterGui. Скрипт обновит надпись при появлении и получении урона."),
  addScript("ui-toggle-panel", "ui", "Открыть и закрыть меню", "Кнопка показывает или прячет окно меню. Используй её для паузы, списка заданий или настроек.", ["интерфейс", "меню", "кнопка", "Frame", "Visible"], `local button = script.Parent\nlocal panel = button.Parent:WaitForChild("MenuFrame")\nbutton.Activated:Connect(function()\n panel.Visible = not panel.Visible\nend)`, "LocalScript внутри TextButton", "В ScreenGui создай TextButton и Frame с именем MenuFrame. Положи LocalScript в кнопку."),
  addScript("ui-close-panel", "ui", "Закрыть окно крестиком", "Крестик прячет окно интерфейса после нажатия. Это удобно для всплывающего магазина или окна помощи.", ["интерфейс", "окно", "закрыть", "кнопка", "Frame"], `local button = script.Parent\nlocal panel = button:FindFirstAncestor("Window")\nbutton.Activated:Connect(function()\n if panel then panel.Visible = false end\nend)`, "LocalScript внутри TextButton крестика", "Назови Frame окна Window, помести внутрь него кнопку-крестик и добавь в кнопку LocalScript."),
  addScript("ui-open-panel", "ui", "Открыть окно магазина", "Показывает окно магазина при нажатии на кнопку. Подходит для отдельного меню покупки предметов.", ["интерфейс", "магазин", "открыть", "кнопка", "Frame"], `local button = script.Parent\nlocal screen = button:FindFirstAncestorOfClass("ScreenGui")\nlocal panel = screen:WaitForChild("ShopFrame")\nbutton.Activated:Connect(function()\n panel.Visible = true\nend)`, "LocalScript внутри кнопки магазина", "Создай Frame ShopFrame в том же ScreenGui и выключи у него Visible. Помести LocalScript в кнопку."),
  addScript("ui-button-color", "ui", "Кнопка меняет цвет после нажатия", "Меняет цвет кнопки, когда игрок нажимает её. Можно показать, что переключатель включён.", ["интерфейс", "кнопка", "цвет", "Activated"], `local button = script.Parent\nlocal on = false\nbutton.Activated:Connect(function()\n on = not on\n button.BackgroundColor3 = on and Color3.fromRGB(70, 190, 120) or Color3.fromRGB(70, 90, 130)\nend)`, "LocalScript внутри TextButton", "Добавь TextButton в ScreenGui. Цвет можно изменить в строках Color3.fromRGB."),
  addScript("ui-progress-bar", "ui", "Заполнить полоску здоровья", "Ширина полоски меняется вместе со здоровьем персонажа. Наглядно показывает, сколько сил осталось.", ["интерфейс", "здоровье", "полоска", "бар", "Size"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nlocal bar = script.Parent\nlocal function watch(character)\n local h = character:WaitForChild("Humanoid")\n local function update()\n  local fraction = math.clamp(h.Health / h.MaxHealth, 0, 1)\n  bar.Size = UDim2.new(fraction, 0, bar.Size.Y.Scale, bar.Size.Y.Offset)\n end\n update()\n h.HealthChanged:Connect(update)\nend\nplayer.CharacterAdded:Connect(watch)\nif player.Character then watch(player.Character) end`, "LocalScript внутри цветного Frame", "Создай внешний Frame и вложенный цветной Frame. Добавь LocalScript внутрь цветного Frame."),
  addScript("ui-countdown-banner", "ui", "Показать обратный отсчёт на экране", "Показывает числа от 10 до 1, а затем надпись «Старт!». Полезно перед началом раунда.", ["интерфейс", "таймер", "обратный отсчёт", "раунд", "TextLabel"], `local label = script.Parent\nfor seconds = 10, 1, -1 do\n label.Text = "Старт через " .. seconds\n task.wait(1)\nend\nlabel.Text = "Старт!"`, "LocalScript внутри TextLabel", "Помести TextLabel в StarterGui. Отсчёт запускается для каждого игрока при загрузке интерфейса."),
  addScript("ui-touch-message", "ui", "Показать сообщение после события", "Меняет текст подсказки, когда игрок касается нужной кнопки интерфейса. Например, подтверждает выбор предмета.", ["интерфейс", "сообщение", "TextLabel", "кнопка"], `local button = script.Parent\nlocal label = button.Parent:WaitForChild("StatusLabel")\nbutton.Activated:Connect(function()\n label.Text = "Выбрано!"\nend)`, "LocalScript внутри TextButton", "Рядом с кнопкой в том же Frame создай TextLabel с именем StatusLabel."),
  addScript("ui-reset-button", "ui", "Кнопка перезапускает персонажа", "Позволяет игроку нажать кнопку и начать заново. Полезно для коротких испытаний и паркура.", ["интерфейс", "кнопка", "перезапуск", "персонаж"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nscript.Parent.Activated:Connect(function()\n player:LoadCharacter()\nend)`, "LocalScript внутри TextButton", "Создай кнопку в StarterGui. Этот пример предназначен для собственной игры; серверные правила можно настроить отдельно."),
  addScript("ui-player-name", "ui", "Показать имя игрока в приветствии", "Пишет имя текущего игрока в надпись. Удобно для приветствия в лобби.", ["интерфейс", "имя", "игрок", "TextLabel"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nscript.Parent.Text = "Привет, " .. player.DisplayName .. "!"`, "LocalScript внутри TextLabel", "Помести TextLabel и LocalScript в StarterGui."),
  addScript("ui-inventory-count", "ui", "Показать количество предметов в сумке", "Считает предметы в стандартном рюкзаке игрока и выводит число. Пригодится в игре, где нужно следить за собранными вещами.", ["интерфейс", "инвентарь", "рюкзак", "Backpack", "TextLabel"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nlocal label = script.Parent\nlocal backpack = player:WaitForChild("Backpack")\nlocal function update()\n local count = #backpack:GetChildren()\n label.Text = "Предметов: " .. count\nend\nupdate()\nbackpack.ChildAdded:Connect(update)\nbackpack.ChildRemoved:Connect(update)`, "LocalScript внутри TextLabel", "Создай TextLabel в StarterGui. Подсчёт показывает количество объектов в Backpack, а не число зарядов предмета."),
  addScript("world-touch-lamp", "interaction", "Включить свет при касании выключателя", "Игрок касается выключателя, и лампа загорается. Подходит для тёмного коридора или секретной комнаты.", ["окружение", "выключатель", "свет", "PointLight", "касание"], `local switch = script.Parent\nlocal lamp = workspace:WaitForChild("Lamp")\nlocal light = lamp:WaitForChild("PointLight")\nlocal used = false\nswitch.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n if not model or not model:FindFirstChildOfClass("Humanoid") or used then return end\n used = true\n light.Enabled = true\nend)`, "Script внутри выключателя", "Создай в Workspace детали Switch и Lamp. Добавь PointLight внутрь Lamp. Вставь Script в Switch."),
  addScript("world-pressure-door", "interaction", "Нажать на плиту, чтобы открыть ворота", "Плита поднимает ворота, когда на неё наступает персонаж. Это простая загадка для комнаты или лабиринта.", ["окружение", "плита", "ворота", "TweenService", "Touched"], `local TweenService = game:GetService("TweenService")\nlocal plate = script.Parent\nlocal gate = workspace:WaitForChild("Gate")\nlocal opened = false\nplate.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n if opened or not model or not model:FindFirstChildOfClass("Humanoid") then return end\n opened = true\n local goal = {Position = gate.Position + Vector3.new(0, 8, 0)}\n TweenService:Create(gate, TweenInfo.new(1), goal):Play()\nend)`, "Script внутри плиты", "Назови детали PressurePlate и Gate. Ворота должны быть Anchored. Положи Script в PressurePlate."),
  addScript("world-checkpoint-color", "interaction", "Чекпоинт меняет цвет при касании", "Окрашивает чекпоинт, когда на него наступает игрок. Так легко заметить, что точка сохранения активирована.", ["окружение", "чекпоинт", "цвет", "паркур", "касание"], `local pad = script.Parent\nlocal activated = {}\npad.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n local player = model and game:GetService("Players"):GetPlayerFromCharacter(model)\n if not player or activated[player] then return end\n activated[player] = true\n pad.Color = Color3.fromRGB(70, 220, 120)\nend)`, "Script внутри детали-чекпоинта", "Создай Anchored Part как точку паркура и помести в него обычный Script."),
  addScript("world-bridge-trigger", "interaction", "Появление моста после нажатия", "Показывает скрытый мост, когда игрок касается рычага. Используй для секретного пути или головоломки.", ["окружение", "мост", "рычаг", "CanCollide", "касание"], `local lever = script.Parent\nlocal bridge = workspace:WaitForChild("Bridge")\nlocal activated = false\nlever.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n if activated or not model or not model:FindFirstChildOfClass("Humanoid") then return end\n activated = true\n bridge.Transparency = 0\n bridge.CanCollide = true\nend)`, "Script внутри рычага", "Создай Anchored Part Bridge, задай ему Transparency = 1 и CanCollide = false. Добавь отдельную деталь Lever со Script."),
  addScript("world-lava-damage", "interaction", "Лава наносит урон, но не убивает сразу", "Снимает 20 здоровья при касании лавы. Игрок может успеть выбраться, если у него осталось здоровье.", ["окружение", "лава", "урон", "Humanoid", "касание"], `local lava = script.Parent\nlocal recent = {}\nlava.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n local h = model and model:FindFirstChildOfClass("Humanoid")\n if not h or recent[h] then return end\n recent[h] = true\n h:TakeDamage(20)\n task.wait(1)\n recent[h] = nil\nend)`, "Script внутри детали лавы", "Покрась Part в красный или оранжевый, включи Anchored и помести в него Script."),
  addScript("world-collectible-star", "interaction", "Подобрать звезду окружения", "Звезда исчезает при касании и добавляет одну монету в leaderstats. Подойдёт как редкий предмет на карте.", ["окружение", "сбор", "звезда", "Coins", "leaderstats"], `local Players = game:GetService("Players")\nlocal item = script.Parent\nlocal taken = false\nitem.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n local player = model and Players:GetPlayerFromCharacter(model)\n if not player or taken then return end\n local stats = player:FindFirstChild("leaderstats")\n local coins = stats and stats:FindFirstChild("Coins")\n if not coins then return end\n taken = true\n coins.Value += 1\n item:Destroy()\nend)`, "Script внутри звезды", "Создай leaderstats и IntValue Coins на сервере. Звезда должна быть Part или MeshPart с CanTouch = true."),
  addScript("world-rolling-rock", "interaction", "Толкнуть камень нажатием E", "Игрок может приблизиться к камню и нажать E, чтобы сдвинуть его. Это создаёт простое взаимодействие с окружением.", ["окружение", "камень", "ProximityPrompt", "E", "физика"], `local rock = script.Parent\nlocal prompt = rock:WaitForChild("ProximityPrompt")\nprompt.ActionText = "Толкнуть"\nprompt.ObjectText = "Камень"\nprompt.Triggered:Connect(function(player)\n local character = player.Character\n local root = character and character:FindFirstChild("HumanoidRootPart")\n if not root then return end\n local direction = (rock.Position - root.Position).Unit\n rock.Anchored = false\n rock:ApplyImpulse(direction * rock.AssemblyMass * 35)\nend)`, "Script внутри камня", "Добавь ProximityPrompt внутрь детали Rock. У камня должны быть CanCollide и CanTouch включены."),
  addScript("world-lift-platform", "interaction", "Вызвать лифт кнопкой E", "Поднимает платформу-лифт, когда игрок нажимает E возле неё. Подойдёт для башни или многоэтажной карты.", ["окружение", "лифт", "ProximityPrompt", "TweenService", "E"], `local TweenService = game:GetService("TweenService")\nlocal lift = script.Parent\nlocal prompt = lift:WaitForChild("ProximityPrompt")\nlocal busy = false\nprompt.Triggered:Connect(function()\n if busy then return end\n busy = true\n local goal = {Position = lift.Position + Vector3.new(0, 12, 0)}\n local tween = TweenService:Create(lift, TweenInfo.new(3), goal)\n tween:Play()\n tween.Completed:Wait()\n busy = false\nend)`, "Script и ProximityPrompt внутри платформы лифта", "Создай Anchored платформу-лифт и вложи в неё ProximityPrompt. При каждом нажатии платформа поднимается на 12 studs."),
  addScript("world-fence-switch", "interaction", "Переключить невидимый барьер", "Нажатие E включает или выключает невидимую стену. Можно использовать для ворот, силового поля или временного прохода.", ["окружение", "барьер", "ProximityPrompt", "CanCollide", "переключатель"], `local prompt = script.Parent:WaitForChild("ProximityPrompt")\nlocal barrier = workspace:WaitForChild("Barrier")\nprompt.Triggered:Connect(function()\n barrier.CanCollide = not barrier.CanCollide\n barrier.Transparency = barrier.CanCollide and 0.5 or 1\nend)`, "Script в переключателе с ProximityPrompt", "Создай деталь Barrier, добавь отдельный переключатель с ProximityPrompt. Барьер должен быть Anchored."),
  addScript("world-rolling-log", "objects", "Бревно вращается как препятствие", "Медленно вращает закреплённое бревно, создавая движущуюся опасность на трассе.", ["окружение", "бревно", "вращение", "TweenService", "паркур"], `local RunService = game:GetService("RunService")\nlocal log = script.Parent\nlocal speed = math.rad(45)\nRunService.Heartbeat:Connect(function(deltaTime)\n log.CFrame = log.CFrame * CFrame.Angles(0, 0, speed * deltaTime)\nend)`, "Script внутри Anchored детали-бревна", "Создай длинный цилиндрический Part, включи Anchored и CanCollide. Скрипт вращает бревно вокруг его локальной оси."),
  addScript("world-touch-bridge", "interaction", "Мост исчезает после прохода", "Мост становится прозрачным и проходимым после касания. Хорошо подходит как исчезающая часть паркура.", ["окружение", "мост", "исчезает", "CanCollide", "паркур"], `local bridge = script.Parent\nlocal used = false\nbridge.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n if used or not model or not model:FindFirstChildOfClass("Humanoid") then return end\n used = true\n task.wait(0.5)\n bridge.Transparency = 1\n bridge.CanCollide = false\nend)`, "Script внутри детали-моста", "Для составного моста помести детали в Model и повтори скрипт для каждой платформы или управляй ими из одной модели."),
  addScript("world-reset-prop", "interaction", "Вернуть предмет на место", "Возвращает сдвинутый предмет в начальную точку через несколько секунд. Подойдёт для камня, коробки или подвижной детали.", ["окружение", "сброс", "предмет", "позиция", "таймер"], `local part = script.Parent\nlocal startCFrame = part.CFrame\nlocal busy = false\npart.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n if busy or not model or not model:FindFirstChildOfClass("Humanoid") then return end\n busy = true\n task.wait(3)\n part.AssemblyLinearVelocity = Vector3.zero\n part.AssemblyAngularVelocity = Vector3.zero\n part.CFrame = startCFrame\n busy = false\nend)`, "Script внутри предмета", "Работает с одной деталью. Не включай Anchored, если хочешь, чтобы предмет можно было толкать."),
  addScript("world-touch-warning", "interaction", "Показать игроку предупреждение у края", "Пишет сообщение в Output, когда персонаж касается опасной зоны. Можно заменить print на собственный интерфейс.", ["окружение", "предупреждение", "край", "касание", "Output"], `local zone = script.Parent\nlocal Players = game:GetService("Players")\nlocal recent = {}\nzone.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n local player = model and Players:GetPlayerFromCharacter(model)\n if not player or recent[player] then return end\n recent[player] = true\n print(player.Name .. ": осторожно, рядом край!")\n task.wait(3)\n recent[player] = nil\nend)`, "Script внутри предупреждающей зоны", "Положи прозрачную деталь рядом с обрывом, включи CanTouch и отключи CanCollide. Текст появится в Output."),
  addScript("world-open-gate-key", "interaction", "Открыть ворота ключом", "Если у игрока есть Tool с именем Key, ворота плавно откроются. Это основа простой загадки с поиском ключа.", ["окружение", "ворота", "ключ", "инвентарь", "TweenService"], `local TweenService = game:GetService("TweenService")\nlocal prompt = script.Parent:WaitForChild("ProximityPrompt")\nlocal gate = workspace:WaitForChild("Gate")\nlocal opened = false\nprompt.Triggered:Connect(function(player)\n local backpack = player:FindFirstChild("Backpack")\n local character = player.Character\n local key = (backpack and backpack:FindFirstChild("Key")) or (character and character:FindFirstChild("Key"))\n if not key or opened then return end\n opened = true\n TweenService:Create(gate, TweenInfo.new(1), {Position = gate.Position + Vector3.new(0, 8, 0)}):Play()\nend)`, "Script и ProximityPrompt внутри замка", "Создай Tool с именем Key и выдай его игроку для проверки. Создай Anchored ворота Gate в Workspace."),
  addScript("world-touch-teleport", "interaction", "Телепортировать игрока в секретную комнату", "Переносит коснувшегося игрока к невидимой точке назначения. Подходит для портала или скрытого входа.", ["окружение", "телепорт", "портал", "касание", "CFrame"], `local portal = script.Parent\nlocal destination = workspace:WaitForChild("SecretRoomSpawn")\nlocal busy = {}\nportal.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n local root = model and model:FindFirstChild("HumanoidRootPart")\n if not root or busy[model] then return end\n busy[model] = true\n root.CFrame = destination.CFrame + Vector3.new(0, 3, 0)\n task.wait(1)\n busy[model] = nil\nend)`, "Script внутри портала", "Создай Part SecretRoomSpawn в нужном месте. Можно сделать его прозрачным и отключить столкновения. В портал помести Script."),
  addScript("world-falling-rock-reset", "interaction", "Падающий камень возвращается наверх", "Когда игрок касается камня, тот падает, а через пять секунд возвращается на старт. Используй как ловушку или подвижное препятствие.", ["окружение", "камень", "падение", "сброс", "паркур"], `local rock = script.Parent\nlocal start = rock.CFrame\nlocal busy = false\nrock.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n if busy or not model or not model:FindFirstChildOfClass("Humanoid") then return end\n busy = true\n rock.Anchored = false\n task.wait(5)\n rock.AssemblyLinearVelocity = Vector3.zero\n rock.AssemblyAngularVelocity = Vector3.zero\n rock.CFrame = start\n rock.Anchored = true\n busy = false\nend)`, "Script внутри камня", "Камень должен быть Anchored в начале. Скрипт временно отключает закрепление, чтобы он упал."),
  addScript("world-touch-door-open", "interaction", "Открыть дверь при касании ручки", "Дверь плавно уезжает в сторону, когда игрок касается ручки. Это подойдёт для простой автоматической двери.", ["окружение", "дверь", "ручка", "TweenService", "касание"], `local TweenService = game:GetService("TweenService")\nlocal handle = script.Parent\nlocal door = workspace:WaitForChild("Door")\nlocal opened = false\nhandle.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n if opened or not model or not model:FindFirstChildOfClass("Humanoid") then return end\n opened = true\n TweenService:Create(door, TweenInfo.new(0.8), {Position = door.Position + Vector3.new(6, 0, 0)}):Play()\nend)`, "Script внутри ручки", "Создай Anchored деталь Door и отдельную деталь Handle рядом с ней. Помести Script в Handle."),
  addScript("world-touch-fireworks", "interaction", "Запустить фейерверк на финише", "При касании финиша включает ParticleEmitter на несколько секунд. Подойдёт для праздничного завершения паркура.", ["окружение", "фейерверк", "ParticleEmitter", "финиш", "эффект"], `local finish = script.Parent\nlocal emitter = finish:WaitForChild("ParticleEmitter")\nlocal busy = false\nfinish.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n if busy or not model or not model:FindFirstChildOfClass("Humanoid") then return end\n busy = true\n emitter.Enabled = true\n task.wait(3)\n emitter.Enabled = false\n busy = false\nend)`, "Script и ParticleEmitter внутри финиша", "Добавь ParticleEmitter в Attachment на финишной детали. Настрой цвет и скорость частиц через Properties."),
  addScript("world-touch-water", "interaction", "Вода замедляет игрока", "Игрок, коснувшийся воды, двигается медленнее в течение двух секунд. Используй для вязкого болота или липкой поверхности.", ["окружение", "вода", "замедление", "скорость", "касание"], `local water = script.Parent\nlocal busy = {}\nwater.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n local humanoid = model and model:FindFirstChildOfClass("Humanoid")\n if not humanoid or busy[humanoid] then return end\n busy[humanoid] = true\n local oldSpeed = humanoid.WalkSpeed\n humanoid.WalkSpeed = 8\n task.wait(2)\n if humanoid.Parent then humanoid.WalkSpeed = oldSpeed end\n busy[humanoid] = nil\nend)`, "Script внутри водной зоны", "Создай большую прозрачную деталь как воду, включи CanTouch и выключи CanCollide."),
  addScript("world-prompt-lamp", "interaction", "Включать лампу клавишей E", "Игрок подходит к лампе и нажимает E, чтобы включить или выключить свет. Это привычный способ взаимодействовать с объектами.", ["окружение", "лампа", "ProximityPrompt", "свет", "клавиша E"], `local lamp = script.Parent\nlocal prompt = lamp:WaitForChild("ProximityPrompt")\nlocal light = lamp:WaitForChild("PointLight")\nprompt.ActionText = "Включить или выключить"\nprompt.Triggered:Connect(function()\n light.Enabled = not light.Enabled\nend)`, "Script, ProximityPrompt и PointLight внутри лампы", "Добавь PointLight и ProximityPrompt в одну деталь. Нажатие E будет менять состояние света."),
  addScript("world-collectible-respawn", "interaction", "Монета появляется снова через время", "Собранная монета скрывается на десять секунд, затем возвращается. Так предмет может снова собираться без перезапуска игры.", ["окружение", "монета", "сбор", "возврат", "таймер"], `local coin = script.Parent\nlocal busy = false\ncoin.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n if busy or not model or not model:FindFirstChildOfClass("Humanoid") then return end\n busy = true\n coin.Transparency = 1\n coin.CanTouch = false\n task.wait(10)\n coin.Transparency = 0\n coin.CanTouch = true\n busy = false\nend)`, "Script внутри монеты", "Создай монету как Part или MeshPart с Anchored = true. Здесь монета скрывается и возвращается, но счёт не меняется."),
  addScript("world-touch-platform-color", "interaction", "Платформа меняет цвет под игроком", "Перекрашивает платформу в случайный яркий цвет при первом касании. Это простой визуальный эффект для карты.", ["окружение", "платформа", "цвет", "касание", "эффект"], `local part = script.Parent\nlocal Players = game:GetService("Players")\nlocal used = {}\npart.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n local player = model and Players:GetPlayerFromCharacter(model)\n if not player or used[player] then return end\n used[player] = true\n part.Color = Color3.fromHSV(math.random(), 0.8, 1)\nend)`, "Script внутри платформы", "Положи Script в Anchored платформу. Для повторного срабатывания можно очищать used через task.delay."),
  addScript("world-nearby-sign", "interaction", "Табличка показывает подсказку рядом", "Когда игрок подходит к табличке, ProximityPrompt показывает действие «Прочитать». Нажатие E выводит подсказку в Output.", ["окружение", "табличка", "подсказка", "ProximityPrompt", "Output"], `local prompt = script.Parent:WaitForChild("ProximityPrompt")\nprompt.ActionText = "Прочитать"\nprompt.ObjectText = "Табличка"\nprompt.Triggered:Connect(function(player)\n print(player.Name .. ": ищи золотую дверь в конце коридора")\nend)`, "Script и ProximityPrompt внутри таблички", "Добавь ProximityPrompt в деталь таблички. Для настоящего сообщения на экране используй RemoteEvent и LocalScript."),
  addScript("world-platform-lowers", "interaction", "Платформа опускается при касании", "Платформа плавно опускается, когда на неё наступают. Это может быть лифт или нажимная плита.", ["окружение", "платформа", "опускается", "TweenService", "касание"], `local TweenService = game:GetService("TweenService")\nlocal platform = script.Parent\nlocal start = platform.Position\nlocal busy = false\nplatform.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n if busy or not model or not model:FindFirstChildOfClass("Humanoid") then return end\n busy = true\n TweenService:Create(platform, TweenInfo.new(1), {Position = start - Vector3.new(0, 5, 0)}):Play()\n task.wait(3)\n TweenService:Create(platform, TweenInfo.new(1), {Position = start}):Play()\n task.wait(1)\n busy = false\nend)`, "Script внутри Anchored платформы", "Платформа опускается на 5 studs и возвращается. Убедись, что под ней есть место."),
  addScript("world-trigger-sound", "interaction", "Звук запускается рядом с объектом", "Воспроизводит звук один раз, когда игрок касается предмета. Подойдёт для двери, колокольчика или найденного артефакта.", ["окружение", "звук", "касание", "Sound", "эффект"], `local object = script.Parent\nlocal sound = object:WaitForChild("Sound")\nlocal played = false\nobject.Touched:Connect(function(hit)\n local model = hit:FindFirstAncestorOfClass("Model")\n if played or not model or not model:FindFirstChildOfClass("Humanoid") then return end\n played = true\n sound:Play()\nend)`, "Script и Sound внутри объекта", "Вставь SoundId разрешённого аудио в Sound. Вставь обычный Script в тот же объект."),
);

scripts.push(
  addScript("inventory-prompt-pickup", "inventory", "Подобрать предмет клавишей E", "Игрок подходит к предмету и нажимает E, чтобы положить его в Backpack. Подойдёт для ключей, фонарей и других Tool на карте.", ["инвентарь", "подбор", "предмет", "Tool", "ProximityPrompt"], `local tool = script.Parent\nlocal handle = tool:WaitForChild("Handle")\nlocal prompt = handle:WaitForChild("ProximityPrompt")\nlocal taken = false\nprompt.Triggered:Connect(function(player)\n if taken then return end\n local backpack = player:FindFirstChildOfClass("Backpack")\n if not backpack then return end\n taken = true\n tool.Parent = backpack\nend)`, "Script внутри Tool в Workspace", "У Tool должен быть Handle. Добавь ProximityPrompt внутрь Handle. Сам Tool положи в Workspace."),
  addScript("inventory-touch-pickup", "inventory", "Подобрать Tool касанием", "Перемещает Tool в Backpack первого игрока, который коснулся его ручки. Удобно для простых предметов, которые лежат на земле.", ["инвентарь", "подбор", "касание", "Tool", "Backpack"], `local Players = game:GetService("Players")\nlocal tool = script.Parent\nlocal handle = tool:WaitForChild("Handle")\nlocal taken = false\nhandle.Touched:Connect(function(hit)\n local character = hit:FindFirstAncestorOfClass("Model")\n local player = character and Players:GetPlayerFromCharacter(character)\n local backpack = player and player:FindFirstChildOfClass("Backpack")\n if not backpack or taken then return end\n taken = true\n tool.Parent = backpack\nend)`, "Script внутри Tool в Workspace", "У Tool должен быть Part с именем Handle. Положи обычный Script внутрь Tool."),
  addScript("inventory-give-starter-tool", "inventory", "Выдать Tool при появлении игрока", "Копирует выбранный предмет из ServerStorage в Backpack, когда игрок появляется. Например, можно выдать каждому фонарик.", ["инвентарь", "Tool", "ServerStorage", "появление", "Backpack"], `local Players = game:GetService("Players")\nlocal ServerStorage = game:GetService("ServerStorage")\nlocal function giveTool(player)\n local backpack = player:WaitForChild("Backpack")\n local template = ServerStorage:FindFirstChild("Flashlight")\n if template and not backpack:FindFirstChild("Flashlight") then\n  template:Clone().Parent = backpack\n end\nend\nPlayers.PlayerAdded:Connect(function(player)\n player.CharacterAdded:Connect(function() giveTool(player) end)\nend)`, "Script в ServerScriptService", "Положи Tool с именем Flashlight в ServerStorage. Игрок получит его при каждом появлении."),
  addScript("inventory-equipped-label", "inventory", "Показать название экипированного предмета", "Обновляет подпись, когда игрок берёт Tool в руки или убирает его. Подходит для простого HUD инвентаря.", ["инвентарь", "экипировка", "Tool", "HUD", "TextLabel"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nlocal label = script.Parent\nlocal function watch(character)\n local function update()\n  local tool = character:FindFirstChildOfClass("Tool")\n  label.Text = tool and ("В руках: " .. tool.Name) or "В руках: ничего"\n end\n character.ChildAdded:Connect(update)\n character.ChildRemoved:Connect(update)\n update()\nend\nplayer.CharacterAdded:Connect(watch)\nif player.Character then watch(player.Character) end`, "LocalScript внутри TextLabel", "Создай TextLabel в StarterGui. Название изменяется, когда Tool появляется в модели персонажа."),
  addScript("inventory-list-backpack", "inventory", "Показать список предметов в Backpack", "Показывает названия Tool, которые лежат в рюкзаке игрока. Используй как самый простой список инвентаря.", ["инвентарь", "список", "Backpack", "TextLabel", "Tool"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nlocal label = script.Parent\nlocal backpack = player:WaitForChild("Backpack")\nlocal function update()\n local names = {}\n for _, item in ipairs(backpack:GetChildren()) do\n  if item:IsA("Tool") then table.insert(names, item.Name) end\n end\n label.Text = #names > 0 and table.concat(names, "\\n") or "Рюкзак пуст"\nend\nupdate()\nbackpack.ChildAdded:Connect(update)\nbackpack.ChildRemoved:Connect(update)`, "LocalScript внутри TextLabel", "Добавь TextLabel в StarterGui. Надпись обновится при подборе и экипировке Tool."),
  addScript("inventory-equip-named-tool", "inventory", "Экипировать выбранный Tool кнопкой", "Кнопка надевает в руки предмет с заданным именем. Удобно для собственного меню с кнопками предметов.", ["инвентарь", "экипировка", "Tool", "кнопка", "Humanoid"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nlocal toolName = "Flashlight"\nscript.Parent.Activated:Connect(function()\n local character = player.Character\n local humanoid = character and character:FindFirstChildOfClass("Humanoid")\n local backpack = player:FindFirstChildOfClass("Backpack")\n local tool = backpack and backpack:FindFirstChild(toolName)\n if humanoid and tool and tool:IsA("Tool") then\n  humanoid:EquipTool(tool)\n end\nend)`, "LocalScript внутри TextButton", "Положи Tool в Backpack и замени Flashlight на его имя. Кнопку добавь в ScreenGui."),
  addScript("inventory-unequip-button", "inventory", "Убрать предмет из рук кнопкой", "Кнопка возвращает экипированный Tool в рюкзак. Добавь её рядом с кнопками собственного инвентаря.", ["инвентарь", "экипировка", "убрать", "кнопка", "Humanoid"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nscript.Parent.Activated:Connect(function()\n local character = player.Character\n local humanoid = character and character:FindFirstChildOfClass("Humanoid")\n if humanoid then humanoid:UnequipTools() end\nend)`, "LocalScript внутри TextButton", "Добавь TextButton в ScreenGui и положи в него LocalScript."),
  addScript("inventory-hide-default", "inventory", "Скрыть стандартный рюкзак Roblox", "Убирает стандартную панель Backpack, если ты создаёшь собственный интерфейс инвентаря.", ["инвентарь", "интерфейс", "Backpack", "CoreGui", "LocalScript"], `local StarterGui = game:GetService("StarterGui")\nStarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false)`, "LocalScript в StarterPlayerScripts", "Добавь LocalScript в StarterPlayer → StarterPlayerScripts. Для возврата стандартной панели передай true."),
  addScript("inventory-show-default", "inventory", "Вернуть стандартный рюкзак Roblox", "Включает стандартную панель Backpack. Используй, если временно скрывал её собственным меню.", ["инвентарь", "интерфейс", "Backpack", "CoreGui", "LocalScript"], `local StarterGui = game:GetService("StarterGui")\nStarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, true)`, "LocalScript в StarterPlayerScripts", "Добавь LocalScript в StarterPlayer → StarterPlayerScripts."),
  addScript("inventory-use-healing-tool", "inventory", "Аптечка лечит при нажатии", "Tool восстанавливает 30 здоровья игроку, который его использовал, и исчезает. Пример расходуемого предмета.", ["инвентарь", "аптечка", "Tool", "лечение", "Activated"], `local tool = script.Parent\nlocal used = false\ntool.Activated:Connect(function()\n if used then return end\n local character = tool.Parent\n local humanoid = character and character:FindFirstChildOfClass("Humanoid")\n if not humanoid or humanoid.Health <= 0 then return end\n used = true\n humanoid.Health = math.min(humanoid.MaxHealth, humanoid.Health + 30)\n tool:Destroy()\nend)`, "Script внутри Tool", "Создай Tool с Handle и назови его Medkit. Скрипт выполняется на сервере и удаляет аптечку после применения."),
  addScript("inventory-pickup-once-per-player", "inventory", "Подобрать артефакт один раз каждому игроку", "Игрок получает свой счётчик артефактов при касании. Сам артефакт остаётся на карте для остальных игроков.", ["инвентарь", "артефакт", "сбор", "игрок", "IntValue"], `local Players = game:GetService("Players")\nlocal item = script.Parent\nlocal collectedBy = {}\nitem.Touched:Connect(function(hit)\n local character = hit:FindFirstAncestorOfClass("Model")\n local player = character and Players:GetPlayerFromCharacter(character)\n if not player or collectedBy[player] then return end\n local count = player:FindFirstChild("Artifacts")\n if not count then\n  count = Instance.new("IntValue")\n  count.Name = "Artifacts"\n  count.Parent = player\n end\n collectedBy[player] = true\n count.Value += 1\nend)`, "Script внутри артефакта в Workspace", "У предмета включи CanTouch. Подбор действует только до выхода игрока из этого сервера; для сохранения изучи DataStore."),
  addScript("inventory-item-limit-prompt", "inventory", "Не подбирать предметы сверх лимита", "Отключает ProximityPrompt, если у игрока уже есть три Tool. Помогает задать простое ограничение сумки.", ["инвентарь", "лимит", "подбор", "ProximityPrompt", "Backpack"], `local tool = script.Parent\nlocal prompt = tool.Handle:WaitForChild("ProximityPrompt")\nprompt.Triggered:Connect(function(player)\n local backpack = player:FindFirstChildOfClass("Backpack")\n if not backpack then return end\n local count = 0\n for _, item in ipairs(backpack:GetChildren()) do\n  if item:IsA("Tool") then count += 1 end\n end\n if count >= 3 then return end\n tool.Parent = backpack\nend)`, "Script внутри Tool в Workspace", "Добавь Handle и ProximityPrompt в Tool. Проверка выполняется сервером при нажатии E."),
  addScript("inventory-drop-key", "inventory", "Выбросить предмет клавишей Q", "Локальный скрипт просит сервер выбросить экипированный Tool. Сервер проверяет, что предмет действительно принадлежит игроку.", ["инвентарь", "выбросить", "Q", "RemoteEvent", "мультиплеер"], `local Players = game:GetService("Players")\nlocal UserInputService = game:GetService("UserInputService")\nlocal ReplicatedStorage = game:GetService("ReplicatedStorage")\nlocal player = Players.LocalPlayer\nlocal dropEvent = ReplicatedStorage:WaitForChild("DropTool")\nUserInputService.InputBegan:Connect(function(input, processed)\n if processed or input.KeyCode ~= Enum.KeyCode.Q then return end\n local character = player.Character\n local tool = character and character:FindFirstChildOfClass("Tool")\n if tool then dropEvent:FireServer(tool) end\nend)`, "LocalScript в StarterPlayerScripts", "Создай RemoteEvent DropTool в ReplicatedStorage и добавь серверный скрипт-проверку из примера «Сервер проверяет выброшенный предмет»."),
  addScript("inventory-drop-server", "inventory", "Сервер проверяет выброшенный предмет", "Проверяет запрос выброса от клиента и кладёт принадлежащий игроку Tool рядом с ним. Нужен для сетевого выбрасывания клавишей Q.", ["инвентарь", "выбросить", "RemoteEvent", "сервер", "мультиплеер"], `local ReplicatedStorage = game:GetService("ReplicatedStorage")\nlocal dropEvent = ReplicatedStorage:WaitForChild("DropTool")\ndropEvent.OnServerEvent:Connect(function(player, tool)\n if typeof(tool) ~= "Instance" or not tool:IsA("Tool") then return end\n local character = player.Character\n if not character or tool.Parent ~= character then return end\n local root = character:FindFirstChild("HumanoidRootPart")\n local handle = tool:FindFirstChild("Handle")\n if not root or not handle then return end\n tool.Parent = workspace\n handle.CFrame = root.CFrame * CFrame.new(0, 0, -3)\nend)`, "Script в ServerScriptService", "В ReplicatedStorage создай RemoteEvent DropTool. Положи серверный Script в ServerScriptService; проверка не позволяет выбросить чужой предмет."),
  addScript("online-player-count-label", "multiplayer", "Показать число игроков на сервере", "Обновляет надпись, когда кто-то входит в игру или выходит. Подойдёт для лобби и табло ожидания.", ["онлайн", "игроки", "сервер", "интерфейс", "TextLabel"], `local Players = game:GetService("Players")\nlocal label = script.Parent\nlocal function update()\n label.Text = "Игроков: " .. #Players:GetPlayers()\nend\nPlayers.PlayerAdded:Connect(update)\nPlayers.PlayerRemoving:Connect(update)\nupdate()`, "LocalScript внутри TextLabel", "Помести TextLabel и LocalScript в StarterGui. Число показывается отдельно для каждого подключённого игрока."),
  addScript("online-overhead-name", "multiplayer", "Показать имя над каждым игроком", "Создаёт простую табличку с именем над головами персонажей. Сервер добавляет её всем игрокам.", ["онлайн", "мультиплеер", "имя", "BillboardGui", "игрок"], `local Players = game:GetService("Players")\nlocal function addName(character, player)\n local head = character:WaitForChild("Head")\n local gui = Instance.new("BillboardGui")\n gui.Name = "NameTag"\n gui.Size = UDim2.fromOffset(180, 36)\n gui.StudsOffset = Vector3.new(0, 2.5, 0)\n gui.AlwaysOnTop = true\n gui.Parent = head\n local label = Instance.new("TextLabel")\n label.Size = UDim2.fromScale(1, 1)\n label.BackgroundTransparency = 1\n label.Text = player.DisplayName\n label.TextScaled = true\n label.TextColor3 = Color3.new(1, 1, 1)\n label.Parent = gui\nend\nPlayers.PlayerAdded:Connect(function(player)\n player.CharacterAdded:Connect(function(character) addName(character, player) end)\nend)`, "Script в ServerScriptService", "Скрипт добавляет табличку при появлении новых персонажей. Проверь внешний вид в режиме Test с несколькими игроками."),
  addScript("online-balanced-teams", "multiplayer", "Распределить игроков по командам", "При входе назначает игрока в менее заполненную команду. Создаёт простую основу для игры две на две.", ["онлайн", "команды", "мультиплеер", "Team", "игрок"], `local Players = game:GetService("Players")\nlocal Teams = game:GetService("Teams")\nlocal function getOrCreate(name, color)\n local team = Teams:FindFirstChild(name)\n if not team then\n  team = Instance.new("Team")\n  team.Name = name\n  team.TeamColor = BrickColor.new(color)\n  team.AutoAssignable = false\n  team.Parent = Teams\n end\n return team\nend\nlocal red = getOrCreate("Красные", "Bright red")\nlocal blue = getOrCreate("Синие", "Bright blue")\nPlayers.PlayerAdded:Connect(function(player)\n player.Team = (#red:GetPlayers() <= #blue:GetPlayers()) and red or blue\nend)`, "Script в ServerScriptService", "Скрипт сам создаёт две команды в Teams и старается распределять игроков поровну."),
  addScript("online-shared-switch", "multiplayer", "Переключатель меняет мир для всех игроков", "Любой игрок нажимает E, а сервер переключает общее состояние ворот. Все игроки видят одинаковый результат.", ["онлайн", "окружение", "ProximityPrompt", "сервер", "мультиплеер"], `local prompt = script.Parent:WaitForChild("ProximityPrompt")\nlocal gate = workspace:WaitForChild("Gate")\nlocal open = false\nprompt.Triggered:Connect(function(player)\n open = not open\n gate.CanCollide = not open\n gate.Transparency = open and 0.6 or 0\nend)`, "Script у переключателя в Workspace", "Добавь ProximityPrompt в переключатель, создай Anchored Part Gate. Изменения серверного Script видны всем игрокам."),
  addScript("online-personal-pickup", "multiplayer", "Предмет собирается отдельно каждым игроком", "Первый игрок может подобрать предмет, но он не исчезает для остальных. Удобно для заданий, где каждый собирает свой набор.", ["онлайн", "мультиплеер", "подбор", "предмет", "игрок"], `local Players = game:GetService("Players")\nlocal prompt = script.Parent:WaitForChild("ProximityPrompt")\nlocal collected = {}\nprompt.Triggered:Connect(function(player)\n if collected[player] then return end\n collected[player] = true\n local count = player:FindFirstChild("ItemsFound")\n if not count then\n  count = Instance.new("IntValue")\n  count.Name = "ItemsFound"\n  count.Parent = player\n end\n count.Value += 1\nend)`, "Script внутри предмета с ProximityPrompt", "Счётчик создаётся каждому игроку отдельно и хранится только до выхода с сервера. Для сохранения нужен DataStore."),
  addScript("online-join-leave-message-server", "multiplayer", "Отправить сообщение о входе игрока", "Сервер сообщает клиентам, кто подключился. Это серверная половина объявления для общего игрового чата или лобби.", ["онлайн", "игрок", "RemoteEvent", "сервер", "мультиплеер"], `local Players = game:GetService("Players")\nlocal ReplicatedStorage = game:GetService("ReplicatedStorage")\nlocal event = ReplicatedStorage:FindFirstChild("PlayerNotice") or Instance.new("RemoteEvent")\nevent.Name = "PlayerNotice"\nevent.Parent = ReplicatedStorage\nPlayers.PlayerAdded:Connect(function(player)\n event:FireAllClients(player.DisplayName .. " вошёл в игру")\nend)\nPlayers.PlayerRemoving:Connect(function(player)\n event:FireAllClients(player.DisplayName .. " вышел из игры")\nend)`, "Script в ServerScriptService", "Добавь отдельный LocalScript в TextLabel, который слушает PlayerNotice.OnClientEvent и показывает полученное сообщение."),
  addScript("online-join-leave-message-client", "multiplayer", "Показать сообщение о входе игрока", "Принимает от сервера объявление о входе или выходе и показывает его в TextLabel. Работает вместе с серверным примером PlayerNotice.", ["онлайн", "RemoteEvent", "TextLabel", "уведомление", "мультиплеер"], `local ReplicatedStorage = game:GetService("ReplicatedStorage")\nlocal event = ReplicatedStorage:WaitForChild("PlayerNotice")\nlocal label = script.Parent\nevent.OnClientEvent:Connect(function(message)\n label.Text = message\n label.Visible = true\n task.wait(3)\n label.Visible = false\nend)`, "LocalScript внутри TextLabel", "Создай TextLabel в StarterGui. В ServerScriptService должен работать скрипт «Отправить сообщение о входе игрока»."),
  addScript("shop-toggle-frame", "shop", "Открыть и закрыть окно магазина", "Одна кнопка показывает окно магазина при первом нажатии и прячет его при следующем.", ["магазин", "интерфейс", "кнопка", "Frame", "игровой магазин"], `local button = script.Parent\nlocal shop = button.Parent:WaitForChild("ShopFrame")\nbutton.Activated:Connect(function()\n shop.Visible = not shop.Visible\nend)`, "LocalScript внутри кнопки магазина", "В том же ScreenGui создай Frame ShopFrame и поставь Visible = false."),
  addScript("shop-display-wallet", "shop", "Показать баланс в окне магазина", "Показывает число Coins и сразу обновляет его после покупки или награды.", ["магазин", "баланс", "Coins", "leaderstats", "TextLabel"], `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nlocal label = script.Parent\nlocal coins = player:WaitForChild("leaderstats"):WaitForChild("Coins")\nlocal function update() label.Text = "Баланс: " .. coins.Value end\nupdate()\ncoins:GetPropertyChangedSignal("Value"):Connect(update)`, "LocalScript внутри TextLabel магазина", "На сервере должен быть leaderstats с IntValue Coins."),
  addScript("shop-buy-server", "shop", "Купить предмет за Coins на сервере", "Сервер проверяет цену и баланс, списывает монеты и выдаёт предмет из ServerStorage. Клиент не может сам назначить цену.", ["магазин", "Coins", "покупка", "ServerStorage", "RemoteEvent"], `local ReplicatedStorage = game:GetService("ReplicatedStorage")\nlocal ServerStorage = game:GetService("ServerStorage")\nlocal event = ReplicatedStorage:FindFirstChild("BuyShopItem") or Instance.new("RemoteEvent")\nevent.Name = "BuyShopItem"\nevent.Parent = ReplicatedStorage\nlocal products = { Flashlight = 10, Medkit = 25 }\nevent.OnServerEvent:Connect(function(player, itemName)\n local price = products[itemName]\n if not price then return end\n local stats = player:FindFirstChild("leaderstats")\n local coins = stats and stats:FindFirstChild("Coins")\n local template = ServerStorage:FindFirstChild(itemName)\n local backpack = player:FindFirstChildOfClass("Backpack")\n if not coins or not template or not backpack or coins.Value < price then return end\n coins.Value -= price\n template:Clone().Parent = backpack\nend)`, "Script в ServerScriptService", "Положи Tool Flashlight и Medkit в ServerStorage. Укажи цены в products. Нужен leaderstats Coins."),
  addScript("shop-buy-button", "shop", "Попросить купить предмет за Coins", "Кнопка отправляет серверу название выбранного предмета. Цену и возможность покупки проверяет серверный скрипт магазина.", ["магазин", "покупка", "кнопка", "RemoteEvent", "Coins"], `local ReplicatedStorage = game:GetService("ReplicatedStorage")\nlocal buyEvent = ReplicatedStorage:WaitForChild("BuyShopItem")\nlocal itemName = "Flashlight"\nscript.Parent.Activated:Connect(function()\n buyEvent:FireServer(itemName)\nend)`, "LocalScript внутри кнопки товара", "Задай имя предмета так же, как Tool в ServerStorage. Добавь серверный скрипт «Купить предмет за Coins»."),
  addScript("shop-gamepass-button", "shop", "Открыть покупку Game Pass за Robux", "Открывает стандартное окно Roblox для покупки постоянного пропуска. Roblox сам показывает цену и подтверждение игроку.", ["магазин", "Robux", "Game Pass", "MarketplaceService", "покупка"], `local MarketplaceService = game:GetService("MarketplaceService")\nlocal Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nlocal GAME_PASS_ID = 123456789\nscript.Parent.Activated:Connect(function()\n MarketplaceService:PromptGamePassPurchase(player, GAME_PASS_ID)\nend)`, "LocalScript внутри кнопки пропуска", "Создай Game Pass для этой игры и замени 123456789 на его ID. Владение и бонус выдавай отдельным серверным Script."),
  addScript("shop-gamepass-perk", "shop", "Выдать бонус владельцу Game Pass", "Сервер проверяет владение пропуском и увеличивает скорость персонажа. Проверка выполняется при каждом появлении игрока.", ["магазин", "Robux", "Game Pass", "бонус", "сервер"], `local Players = game:GetService("Players")\nlocal MarketplaceService = game:GetService("MarketplaceService")\nlocal GAME_PASS_ID = 123456789\nlocal function setup(player)\n local ok, ownsPass = pcall(function()\n  return MarketplaceService:UserOwnsGamePassAsync(player.UserId, GAME_PASS_ID)\n end)\n if not ok or not ownsPass then return end\n player.CharacterAdded:Connect(function(character)\n  character:WaitForChild("Humanoid").WalkSpeed = 20\n end)\n if player.Character then\n  player.Character:WaitForChild("Humanoid").WalkSpeed = 20\n end\nend\nPlayers.PlayerAdded:Connect(setup)\nfor _, player in ipairs(Players:GetPlayers()) do task.spawn(setup, player) end`, "Script в ServerScriptService", "Используй тот же ID Game Pass, что и в кнопке. Не выдавай бонус только по сообщению от LocalScript."),
  addScript("shop-devproduct-button", "shop", "Открыть покупку набора Coins за Robux", "Кнопка вызывает системное окно Roblox для повторяемого Developer Product. Начислять Coins должен отдельный обработчик ProcessReceipt на сервере.", ["магазин", "Robux", "Developer Product", "MarketplaceService", "покупка"], `local MarketplaceService = game:GetService("MarketplaceService")\nlocal Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nlocal PRODUCT_ID = 1234567890\nscript.Parent.Activated:Connect(function()\n MarketplaceService:PromptProductPurchase(player, PRODUCT_ID)\nend)`, "LocalScript внутри кнопки набора", "Создай Developer Product для своей игры и замени ID. Для выдачи награды обязательно добавь обработчик ProcessReceipt из соседнего примера."),
  addScript("shop-devproduct-receipt", "shop", "Начислить Coins за Developer Product", "Проверяет чек покупки на сервере, сохраняет баланс и ID чека, затем начисляет монеты один раз. Roblox может повторить чек, если обработчик не подтвердил его.", ["магазин", "Robux", "Developer Product", "ProcessReceipt", "DataStore"], `local Players = game:GetService("Players")\nlocal MarketplaceService = game:GetService("MarketplaceService")\nlocal DataStoreService = game:GetService("DataStoreService")\nlocal walletStore = DataStoreService:GetDataStore("RobuxWallet_v1")\nlocal PRODUCT_REWARDS = {[1234567890] = 100}\nlocal loaded = {}\nlocal function setupPlayer(player)\n local stats = player:FindFirstChild("leaderstats") or Instance.new("Folder")\n stats.Name = "leaderstats"\n stats.Parent = player\n local coins = stats:FindFirstChild("Coins") or Instance.new("IntValue")\n coins.Name = "Coins"\n coins.Parent = stats\n local ok, data = pcall(function() return walletStore:GetAsync("u_" .. player.UserId) end)\n if not ok or not player.Parent then return end\n coins.Value = (data and data.balance) or 0\n loaded[player.UserId] = true\nend\nPlayers.PlayerAdded:Connect(setupPlayer)\nPlayers.PlayerRemoving:Connect(function(player) loaded[player.UserId] = nil end)\nfor _, player in ipairs(Players:GetPlayers()) do task.spawn(setupPlayer, player) end\nMarketplaceService.ProcessReceipt = function(receipt)\n local reward = PRODUCT_REWARDS[receipt.ProductId]\n local player = Players:GetPlayerByUserId(receipt.PlayerId)\n if not reward or not player or not loaded[receipt.PlayerId] then return Enum.ProductPurchaseDecision.NotProcessedYet end\n local ok, data = pcall(function()\n  return walletStore:UpdateAsync("u_" .. receipt.PlayerId, function(old)\n   old = old or {balance = 0, receipts = {}}\n   for _, id in ipairs(old.receipts) do if id == receipt.PurchaseId then return old end end\n   old.balance += reward\n   table.insert(old.receipts, receipt.PurchaseId)\n   return old\n  end)\n end)\n if not ok then return Enum.ProductPurchaseDecision.NotProcessedYet end\n local coins = player:FindFirstChild("leaderstats") and player.leaderstats:FindFirstChild("Coins")\n if coins then coins.Value = data.balance end\n return Enum.ProductPurchaseDecision.PurchaseGranted\nend`, "Script в ServerScriptService", "Замени ID и награду в PRODUCT_REWARDS. В этой игре этот скрипт должен быть единственным, который назначает ProcessReceipt. Для теста DataStore включи Studio Access to API Services."),
  addScript("shop-world-vendor", "shop", "Купить товар у продавца клавишей E", "ProximityPrompt просит сервер купить аптечку за Coins. Сервер проверяет баланс, шаблон Tool и цену перед выдачей.", ["магазин", "продавец", "Coins", "ProximityPrompt", "покупка"], `local ServerStorage = game:GetService("ServerStorage")\nlocal vendor = script.Parent\nlocal prompt = vendor:WaitForChild("ProximityPrompt")\nlocal PRICE = 20\nprompt.ActionText = "Купить аптечку: " .. PRICE .. " Coins"\nprompt.Triggered:Connect(function(player)\n local stats = player:FindFirstChild("leaderstats")\n local coins = stats and stats:FindFirstChild("Coins")\n local template = ServerStorage:FindFirstChild("Medkit")\n local backpack = player:FindFirstChildOfClass("Backpack")\n if not coins or not template or not backpack or coins.Value < PRICE then return end\n coins.Value -= PRICE\n template:Clone().Parent = backpack\nend)`, "Script и ProximityPrompt внутри NPC-продавца", "Положи Tool Medkit в ServerStorage, создай leaderstats Coins и добавь ProximityPrompt продавцу."),
  addScript("shop-product-price-label", "shop", "Показать цену Developer Product из Roblox", "Получает текущее название и цену Robux у Developer Product и выводит их на кнопке. Roblox всё равно покажет системное подтверждение покупки.", ["магазин", "Robux", "цена", "Developer Product", "GetProductInfo"], `local MarketplaceService = game:GetService("MarketplaceService")\nlocal PRODUCT_ID = 1234567890\nlocal button = script.Parent\nlocal ok, info = pcall(function()\n return MarketplaceService:GetProductInfo(PRODUCT_ID, Enum.InfoType.Product)\nend)\nif ok then\n button.Text = info.Name .. " — " .. info.PriceInRobux .. " R$"\nelse\n button.Text = "Купить набор"\nend`, "LocalScript внутри TextButton", "Замени ID на Developer Product своей игры. Для пропуска используй Enum.InfoType.GamePass и ID пропуска."),
  addScript("shop-server-owned-world-item", "shop", "Купить общий объект за Coins", "Сервер списывает монеты и открывает общие ворота для всех игроков. Это пример покупки улучшения, которое меняет игровой мир.", ["магазин", "Coins", "ворота", "мультиплеер", "покупка"], `local prompt = script.Parent:WaitForChild("ProximityPrompt")\nlocal gate = workspace:WaitForChild("Gate")\nlocal PRICE = 100\nlocal sold = false\nprompt.Triggered:Connect(function(player)\n if sold then return end\n local stats = player:FindFirstChild("leaderstats")\n local coins = stats and stats:FindFirstChild("Coins")\n if not coins or coins.Value < PRICE then return end\n coins.Value -= PRICE\n sold = true\n gate.CanCollide = false\n gate.Transparency = 0.6\n prompt.Enabled = false\nend)`, "Script внутри продавца с ProximityPrompt", "Создай ворота Gate и leaderstats Coins. Первая успешная покупка открывает ворота для всего сервера."),
);

scripts.push(
  addScript("ui-open-own-window", "ui", "Открыть своё окно интерфейса", "Показывает Frame с меню, правилами или настройками, когда игрок нажимает кнопку. Это простая основа собственного интерфейса.", ["интерфейс", "своё окно", "открыть", "Frame", "кнопка"], `local button = script.Parent\nlocal screen = button:FindFirstAncestorOfClass("ScreenGui")\nlocal window = screen:WaitForChild("InfoWindow")\nbutton.Activated:Connect(function()\n window.Visible = true\nend)`, "LocalScript внутри TextButton", "В ScreenGui создай Frame с именем InfoWindow и поставь Visible = false. Кнопку и скрипт положи в тот же ScreenGui."),
  addScript("ui-close-own-window", "ui", "Закрыть своё окно интерфейса", "Кнопка закрывает Frame-окно. Добавь её как крестик или кнопку «Назад» в своём меню.", ["интерфейс", "своё окно", "закрыть", "Frame", "крестик"], `local button = script.Parent\nlocal screen = button:FindFirstAncestorOfClass("ScreenGui")\nlocal window = screen:WaitForChild("InfoWindow")\nbutton.Activated:Connect(function()\n window.Visible = false\nend)`, "LocalScript внутри кнопки закрытия", "Назови окно InfoWindow и помести кнопку закрытия внутрь него. Само окно и кнопка должны быть в одном ScreenGui."),
  addScript("ui-switch-pages", "ui", "Переключать страницы своего меню", "Показывает выбранную страницу и прячет остальные. Удобно для меню с разделами «Главная», «Настройки» и «Помощь».", ["интерфейс", "страницы", "вкладки", "меню", "Frame"], `local button = script.Parent\nlocal screen = button:FindFirstAncestorOfClass("ScreenGui")\nlocal pages = screen:WaitForChild("Pages")\nlocal pageName = "SettingsPage"\nbutton.Activated:Connect(function()\n for _, page in ipairs(pages:GetChildren()) do\n  if page:IsA("GuiObject") then page.Visible = false end\n end\n local selected = pages:FindFirstChild(pageName)\n if selected then selected.Visible = true end\nend)`, "LocalScript внутри кнопки вкладки", "Создай Frame Pages, помести внутрь него страницы Frame и назови одну SettingsPage. Поменяй pageName для каждой вкладки."),
  addScript("ui-toggle-menu-key", "ui", "Открывать меню клавишей M", "Клавиша M показывает или прячет окно меню. Этот вариант рассчитан на клавиатуру компьютера.", ["интерфейс", "клавиатура", "клавиша M", "меню", "UserInputService"], `local UserInputService = game:GetService("UserInputService")\nlocal screen = script.Parent\nlocal window = screen:WaitForChild("MenuFrame")\nUserInputService.InputBegan:Connect(function(input, processed)\n if processed or input.KeyCode ~= Enum.KeyCode.M then return end\n window.Visible = not window.Visible\nend)`, "LocalScript внутри ScreenGui", "Положи LocalScript в ScreenGui, создай внутри Frame MenuFrame и выключи у него Visible. Для телефонов добавь кнопку открытия."),
  addScript("ui-toggle-other-screen", "ui", "Показать или скрыть другой экран", "Кнопка переключает отдельный ScreenGui, например экран карты или заданий. Кнопка управления остаётся видимой в другом ScreenGui.", ["интерфейс", "ScreenGui", "показать", "скрыть", "кнопка"], `local button = script.Parent\nlocal playerGui = button:FindFirstAncestorOfClass("PlayerGui")\nlocal targetGui = playerGui:WaitForChild("MapGui")\nbutton.Activated:Connect(function()\n targetGui.Enabled = not targetGui.Enabled\nend)`, "LocalScript внутри кнопки в отдельном ScreenGui", "Создай отдельный ScreenGui MapGui и кнопку в другом ScreenGui. В MapGui поставь Enabled = false."),
  addScript("ui-set-icon-image", "ui", "Поставить загруженную картинку на кнопку", "Устанавливает загруженную в Roblox картинку на ImageButton. Так можно сделать кнопку с иконкой дома, рюкзака или настроек.", ["интерфейс", "иконка", "ImageButton", "Image", "rbxassetid"], `local button = script.Parent\nbutton.Image = "rbxassetid://1234567890"\nbutton.ScaleType = Enum.ScaleType.Fit`, "LocalScript внутри ImageButton", "Сначала загрузи картинку через Asset Manager и скопируй её ID. Замени цифры на свой ID; ImageButton можно создать в ScreenGui."),
  addScript("ui-icon-opens-window", "ui", "Открыть окно нажатием на иконку", "Кнопка-картинка открывает выбранное окно интерфейса. На компьютере её нажимают мышью, на телефоне касаются пальцем.", ["интерфейс", "иконка", "ImageButton", "окно", "Activated"], `local button = script.Parent\nlocal screen = button:FindFirstAncestorOfClass("ScreenGui")\nlocal window = screen:WaitForChild("InventoryWindow")\nbutton.Activated:Connect(function()\n window.Visible = true\nend)`, "LocalScript внутри ImageButton", "Добавь ImageButton и Frame InventoryWindow в один ScreenGui. Выключи Visible у окна и задай ImageButton свойство Image."),
  addScript("ui-icon-toggle-window", "ui", "Иконка открывает и закрывает окно", "Повторное нажатие на иконку прячет окно. Подойдёт для кнопки рюкзака или карты.", ["интерфейс", "иконка", "ImageButton", "переключатель", "окно"], `local button = script.Parent\nlocal screen = button:FindFirstAncestorOfClass("ScreenGui")\nlocal window = screen:WaitForChild("InventoryWindow")\nbutton.Activated:Connect(function()\n window.Visible = not window.Visible\nend)`, "LocalScript внутри ImageButton", "Создай Frame InventoryWindow внутри того же ScreenGui и начни с Visible = false."),
  addScript("ui-icon-change-state", "ui", "Менять иконку при нажатии", "Переключает картинку кнопки между закрытым и открытым состоянием. Например, можно показать включённый или выключенный звук.", ["интерфейс", "иконка", "ImageButton", "состояние", "Image"], `local button = script.Parent\nlocal isOn = false\nlocal offImage = "rbxassetid://1111111111"\nlocal onImage = "rbxassetid://2222222222"\nbutton.Activated:Connect(function()\n isOn = not isOn\n button.Image = isOn and onImage or offImage\nend)`, "LocalScript внутри ImageButton", "Загрузи две картинки в Roblox и подставь их ID вместо примеров. Можно заменить картинки на свои состояния."),
  addScript("ui-icon-hover-images", "ui", "Задать иконке вид при наведении", "Показывает другую картинку при наведении мыши и во время нажатия. Задаёт стандартные свойства ImageButton.", ["интерфейс", "иконка", "ImageButton", "HoverImage", "PressedImage"], `local button = script.Parent\nbutton.Image = "rbxassetid://1111111111"\nbutton.HoverImage = "rbxassetid://2222222222"\nbutton.PressedImage = "rbxassetid://3333333333"`, "LocalScript внутри ImageButton", "Загрузи три изображения и замени ID. На телефоне нет наведения мыши, но состояние нажатия работает."),
  addScript("ui-icon-fit", "ui", "Вписать иконку в квадратную кнопку", "Настраивает ImageButton так, чтобы картинка целиком помещалась в кнопку и не растягивалась.", ["интерфейс", "иконка", "ImageButton", "ScaleType", "картинка"], `local button = script.Parent\nbutton.ScaleType = Enum.ScaleType.Fit\nbutton.BackgroundTransparency = 1\nbutton.ImageTransparency = 0`, "LocalScript внутри ImageButton", "Подходит для квадратной иконки. Выбери подходящий размер кнопки через свойство Size."),
  addScript("ui-icon-tooltip", "ui", "Показывать подсказку у иконки", "Показывает текстовую подсказку при наведении мыши или касании кнопки. Игрок поймёт, что делает незнакомая иконка.", ["интерфейс", "иконка", "подсказка", "ImageButton", "TextLabel"], `local UserInputService = game:GetService("UserInputService")\nlocal button = script.Parent\nlocal screen = button:FindFirstAncestorOfClass("ScreenGui")\nlocal tip = screen:WaitForChild("IconTooltip")\nlocal function show() tip.Visible = true end\nlocal function hide() tip.Visible = false end\nbutton.MouseEnter:Connect(show)\nbutton.MouseLeave:Connect(hide)\nbutton.Activated:Connect(function()\n if UserInputService.TouchEnabled then tip.Visible = not tip.Visible end\nend)`, "LocalScript внутри ImageButton", "Создай TextLabel IconTooltip в ScreenGui, задай ему текст и поставь Visible = false. Наведение удобно на компьютере, касание — на телефоне."),
  addScript("ui-scale-for-screen", "ui", "Подстроить размер интерфейса под экран", "Меняет UIScale для небольших и больших экранов. Помогает сделать своё меню удобнее на телефоне и компьютере.", ["интерфейс", "UIScale", "телефон", "размер", "экран"], `local camera = workspace.CurrentCamera\nlocal root = script.Parent\nlocal scale = root:FindFirstChildOfClass("UIScale") or Instance.new("UIScale")\nscale.Parent = root\nlocal function update()\n local width = camera.ViewportSize.X\n scale.Scale = width < 700 and 0.8 or 1\nend\ncamera:GetPropertyChangedSignal("ViewportSize"):Connect(update)\nupdate()`, "LocalScript внутри корневого Frame интерфейса", "Положи LocalScript внутрь главного Frame и проверь ширину в условии 700. На телефоне попробуй масштаб 0.8."),
  addScript("ui-click-icon-sound", "ui", "Проиграть звук при нажатии на кнопку", "Локально проигрывает короткий щелчок, когда игрок нажимает кнопку интерфейса.", ["интерфейс", "звук", "ImageButton", "Activated", "Sound"], `local button = script.Parent\nlocal sound = button:WaitForChild("Sound")\nbutton.Activated:Connect(function()\n sound:Play()\nend)`, "LocalScript и Sound внутри кнопки", "Добавь Sound в ImageButton или TextButton. Выбери разрешённый SoundId в свойствах Sound."),
);

scripts.push(
  addScript("ui-health-bar", "ui", "Показать полоску здоровья", "Показывает здоровье цветной полоской и обновляет её после урона, лечения и возрождения.", ["интерфейс", "здоровье", "полоска", "Humanoid", "Health"], String.raw`local Players = game:GetService("Players")
local player = Players.LocalPlayer
local healthBar = script.Parent
local fill = healthBar:WaitForChild("Fill")
local healthConnection
local maxHealthConnection

local function watch(character)
    if healthConnection then healthConnection:Disconnect() end
    if maxHealthConnection then maxHealthConnection:Disconnect() end

    local humanoid = character:WaitForChild("Humanoid")
    local function update()
        local ratio = 0
        if humanoid.MaxHealth > 0 then
            ratio = humanoid.Health / humanoid.MaxHealth
        end
        fill.Size = UDim2.new(math.clamp(ratio, 0, 1), 0, 1, 0)
    end

    healthConnection = humanoid.HealthChanged:Connect(update)
    maxHealthConnection = humanoid:GetPropertyChangedSignal("MaxHealth"):Connect(update)
    update()
end

player.CharacterAdded:Connect(watch)
if player.Character then
    watch(player.Character)
end`, "LocalScript внутри Frame HealthBar", "Создай дерево StarterGui > HealthGui (ScreenGui) > HealthBar (Frame). Внутри HealthBar создай дочерний Frame с именем Fill и положи LocalScript тоже прямо в HealthBar, рядом с Fill. У Fill поставь Position = (0, 0, 0, 0), Size = (1, 0, 1, 0), AnchorPoint = (0, 0), BorderSizePixel = 0 и яркий BackgroundColor3. У HealthBar включи ClipsDescendants, выбери Size и Position. Код меняет ширину Fill; имя Fill должно совпадать, имя HealthBar можно сменить, потому что скрипт использует script.Parent."),
  addScript("ui-pause-menu", "ui", "Открыть меню паузы", "Клавиша Escape показывает меню паузы, а кнопка продолжения закрывает его.", ["интерфейс", "пауза", "Escape", "UserInputService", "меню"], String.raw`local UserInputService = game:GetService("UserInputService")
local gui = script.Parent
local panel = gui:WaitForChild("PausePanel")
local resume = panel:WaitForChild("ResumeButton")
panel.Visible = false
UserInputService.InputBegan:Connect(function(input, processed)
    if not processed and input.KeyCode == Enum.KeyCode.Escape then
        panel.Visible = not panel.Visible
    end
end)
resume.Activated:Connect(function()
    panel.Visible = false
end)`, "LocalScript внутри ScreenGui", "В StarterGui создай ScreenGui > Frame PausePanel > TextButton ResumeButton. Имена должны совпадать. Escape доступна на клавиатуре; для телефона добавь отдельную кнопку паузы."),
  addScript("ui-confirm-exit", "ui", "Показать подтверждение выхода", "Открывает маленькое окно подтверждения, чтобы случайное нажатие не закрывало меню или не сбрасывало выбор.", ["интерфейс", "подтверждение", "окно", "кнопка", "Activated"], String.raw`local gui = script.Parent:FindFirstAncestorOfClass("ScreenGui")
local openButton = script.Parent
local dialog = gui:WaitForChild("ConfirmDialog")
dialog.Visible = false
openButton.Activated:Connect(function()
    dialog.Visible = true
end)
dialog:WaitForChild("CancelButton").Activated:Connect(function()
    dialog.Visible = false
end)
dialog:WaitForChild("ConfirmButton").Activated:Connect(function()
    dialog.Visible = false
    print("Игрок подтвердил действие")
end)`, "LocalScript внутри кнопки действия", "Создай Frame ConfirmDialog и кнопки CancelButton и ConfirmButton. В обработчик подтверждения добавь нужное действие, например закрытие собственного окна или сброс уровня."),
  addScript("ui-toast-message", "ui", "Показать всплывающее уведомление", "На несколько секунд показывает сообщение о найденном предмете, задании или награде.", ["интерфейс", "уведомление", "сообщение", "TextLabel", "таймер"], String.raw`local label = script.Parent:WaitForChild("Notice")
local function showNotice(message)
    label.Text = message
    label.Visible = true
    task.wait(3)
    label.Visible = false
end
showNotice("Добро пожаловать!")`, "LocalScript внутри ScreenGui", "Добавь TextLabel с именем Notice и поставь Visible = false. Замени текст вызова showNotice на нужное сообщение."),
  addScript("ui-volume-slider", "ui", "Настроить громкость ползунком", "Связывает ползунок интерфейса с общей громкостью звуков игры на устройстве игрока.", ["интерфейс", "звук", "громкость", "ползунок", "SoundService"], String.raw`local SoundService = game:GetService("SoundService")
local slider = script.Parent:WaitForChild("Slider")
local fill = slider:WaitForChild("Fill")
local knob = slider:WaitForChild("Knob")
slider.InputBegan:Connect(function(input)
    if input.UserInputType ~= Enum.UserInputType.MouseButton1 and input.UserInputType ~= Enum.UserInputType.Touch then return end
    local connection
    connection = game:GetService("RunService").RenderStepped:Connect(function()
        local x = math.clamp((input.Position.X - slider.AbsolutePosition.X) / slider.AbsoluteSize.X, 0, 1)
        fill.Size = UDim2.new(x, 0, 1, 0)
        knob.Position = UDim2.new(x, 0, 0.5, 0)
        SoundService.Volume = x
    end)
    input.Changed:Connect(function()
        if input.UserInputState == Enum.UserInputState.End then connection:Disconnect() end
    end)
end)`, "LocalScript внутри Frame настроек", "Создай Frame Slider с дочерними Frame Fill и Knob. Этот простой пример подходит для мыши и касания; настрой Minimum и Maximum по ширине ползунка."),
  addScript("inventory-hotkey", "inventory", "Открыть рюкзак клавишей I", "Показывает или прячет собственное окно инвентаря клавишей I.", ["инвентарь", "рюкзак", "клавиша", "UserInputService", "интерфейс"], String.raw`local UserInputService = game:GetService("UserInputService")
local window = script.Parent:WaitForChild("InventoryWindow")
window.Visible = false
UserInputService.InputBegan:Connect(function(input, processed)
    if not processed and input.KeyCode == Enum.KeyCode.I then
        window.Visible = not window.Visible
    end
end)`, "LocalScript внутри ScreenGui", "Положи Frame InventoryWindow и LocalScript внутрь ScreenGui в StarterGui. Для телефонов добавь ImageButton, который переключает Visible."),
  addScript("inventory-icon-list", "inventory", "Показать предметы с иконками", "Рисует в собственном меню предметы рюкзака с названиями и картинками, заданными в таблице.", ["инвентарь", "иконки", "Tool", "ImageLabel", "Backpack"], String.raw`local player = game:GetService("Players").LocalPlayer
local list = script.Parent:WaitForChild("ItemList")
local template = list:WaitForChild("ItemTemplate")
local icons = { Flashlight = "rbxassetid://1111111111", Key = "rbxassetid://2222222222" }
local function refresh()
    for _, child in list:GetChildren() do
        if child:IsA("Frame") and child ~= template then child:Destroy() end
    end
    for _, item in player.Backpack:GetChildren() do
        if item:IsA("Tool") then
            local row = template:Clone()
            row.Name = item.Name
            row.Visible = true
            row:WaitForChild("NameLabel").Text = item.Name
            row:WaitForChild("Icon").Image = icons[item.Name] or ""
            row.Parent = list
        end
    end
end
template.Visible = false
player.Backpack.ChildAdded:Connect(refresh)
player.Backpack.ChildRemoved:Connect(refresh)
refresh()`, "LocalScript внутри Frame инвентаря", "Создай ItemList, внутри него скрытый Frame ItemTemplate, а в нём TextLabel NameLabel и ImageLabel Icon. Замени примерные asset ID на картинки своих предметов."),
  addScript("inventory-drag-slots", "inventory", "Перетаскивать предметы между ячейками", "Позволяет перетаскивать кнопки с предметами между ячейками собственного интерфейса.", ["инвентарь", "перетаскивание", "ячейка", "GuiObject", "Drag"], String.raw`local UserInputService = game:GetService("UserInputService")
local button = script.Parent
local dragging = false
local startPosition
button.InputBegan:Connect(function(input)
    if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
        dragging = true
        startPosition = input.Position
    end
end)
UserInputService.InputChanged:Connect(function(input)
    if dragging and (input.UserInputType == Enum.UserInputType.MouseMovement or input.UserInputType == Enum.UserInputType.Touch) then
        local delta = input.Position - startPosition
        button.Position = UDim2.new(button.Position.X.Scale, button.Position.X.Offset + delta.X, button.Position.Y.Scale, button.Position.Y.Offset + delta.Y)
        startPosition = input.Position
    end
end)
UserInputService.InputEnded:Connect(function(input)
    if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then dragging = false end
end)`, "LocalScript внутри ImageButton ячейки", "Положи LocalScript внутрь ImageButton. Этот базовый пример двигает карточку; для обмена содержимым добавь проверку ячейки под курсором и обмен её данных."),
  addScript("inventory-save-server", "inventory", "Сохранить список предметов игрока", "Сохраняет названия предметов в DataStore при выходе и выдаёт их при следующем входе.", ["инвентарь", "сохранение", "DataStore", "Backpack", "ServerStorage"], String.raw`local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ServerStorage = game:GetService("ServerStorage")
local store = DataStoreService:GetDataStore("SavedInventory_v1")
local function save(player)
    local names = {}
    for _, container in { player.Backpack, player.Character } do
        if container then
            for _, item in container:GetChildren() do
                if item:IsA("Tool") then table.insert(names, item.Name) end
            end
        end
    end
    pcall(function() store:SetAsync(tostring(player.UserId), names) end)
end
Players.PlayerAdded:Connect(function(player)
    local ok, names = pcall(function() return store:GetAsync(tostring(player.UserId)) end)
    if ok and type(names) == "table" then
        for _, name in names do
            local tool = ServerStorage:FindFirstChild(name)
            if tool and tool:IsA("Tool") then tool:Clone().Parent = player:WaitForChild("Backpack") end
        end
    end
end)
Players.PlayerRemoving:Connect(save)
game:BindToClose(function()
    for _, player in Players:GetPlayers() do save(player) end
end)`, "Script в ServerScriptService", "Включи Game Settings > Security > Enable Studio Access to API Services для теста. Храни шаблоны Tool в ServerStorage. Для серьёзной игры обрабатывай ошибки и не сохраняй предметы, которые нельзя вернуть."),
  addScript("online-player-list", "multiplayer", "Показать список игроков сервера", "Обновляет прокручиваемый список имён, когда игроки заходят или выходят.", ["онлайн", "игроки", "список", "Players", "интерфейс"], String.raw`local Players = game:GetService("Players")
local list = script.Parent:WaitForChild("PlayerList")
local template = list:WaitForChild("NameTemplate")
local function refresh()
    for _, child in list:GetChildren() do
        if child:IsA("TextLabel") and child ~= template then child:Destroy() end
    end
    for _, player in Players:GetPlayers() do
        local row = template:Clone()
        row.Text = player.DisplayName
        row.Visible = true
        row.Parent = list
    end
end
template.Visible = false
Players.PlayerAdded:Connect(refresh)
Players.PlayerRemoving:Connect(refresh)
refresh()`, "LocalScript внутри ScreenGui", "Создай ScrollingFrame PlayerList и скрытый TextLabel NameTemplate внутри него."),
  addScript("online-round-start", "multiplayer", "Начать общий раунд", "Сервер начинает раунд, когда набралось достаточно игроков, и сообщает участникам о старте.", ["онлайн", "раунд", "сервер", "игроки", "RemoteEvent"], String.raw`local Players = game:GetService("Players")
local MIN_PLAYERS = 2
local started = false
local function checkPlayers()
    if not started and #Players:GetPlayers() >= MIN_PLAYERS then
        started = true
        print("Раунд начался!")
        workspace:SetAttribute("RoundActive", true)
    end
end
Players.PlayerAdded:Connect(checkPlayers)
Players.PlayerRemoving:Connect(function()
    if #Players:GetPlayers() < MIN_PLAYERS then
        started = false
        workspace:SetAttribute("RoundActive", false)
    end
end)
checkPlayers()`, "Script в ServerScriptService", "Для примера нужны минимум два игрока. Включи Start Server и добавь игроков через Test. Здесь старт отмечается атрибутом RoundActive, который могут читать другие серверные скрипты."),
  addScript("online-team-invite", "multiplayer", "Позвать игрока в команду", "Показывает игроку приглашение вступить в команду через стандартную функцию Roblox.", ["онлайн", "команда", "приглашение", "SocialService", "игрок"], String.raw`local SocialService = game:GetService("SocialService")
local Players = game:GetService("Players")
local player = Players.LocalPlayer
script.Parent.Activated:Connect(function()
    local ok, canInvite = pcall(function()
        return SocialService:CanSendGameInviteAsync(player)
    end)
    if ok and canInvite then
        pcall(function()
            SocialService:PromptGameInvite(player)
        end)
    else
        warn("Приглашение сейчас недоступно")
    end
end)`, "LocalScript внутри кнопки приглашения", "Системное окно приглашения доступно не во всех ситуациях и на всех платформах. Это приглашение в игру Roblox, а не собственное приглашение в команду внутри раунда."),
  addScript("environment-breakable-block", "interaction", "Разрушить блок после нескольких ударов", "Считает касания киркой и временно убирает блок после заданного числа ударов.", ["окружение", "разрушение", "блок", "удар", "касание"], String.raw`local block = script.Parent
local hits = 0
local neededHits = 3
local busy = false
block.Touched:Connect(function(hit)
    if busy or hit.Name ~= "PickaxeHitbox" then return end
    busy = true
    hits += 1
    if hits >= neededHits then
        block.Transparency = 1
        block.CanCollide = false
        task.wait(5)
        hits = 0
        block.Transparency = 0
        block.CanCollide = true
    end
    task.wait(0.2)
    busy = false
end)`, "Script внутри разрушаемого блока", "Создай хитбокс инструмента с именем PickaxeHitbox. Серверный скрипт должен проверять, что удар пришёл от разрешённого инструмента, прежде чем менять блок."),
  addScript("environment-spikes", "objects", "Поднимать шипы по таймеру", "Периодически выдвигает и прячет шипы как опасное препятствие на трассе.", ["окружение", "шипы", "ловушка", "TweenService", "паркур"], String.raw`local TweenService = game:GetService("TweenService")
local spikes = script.Parent
local hidden = spikes.Position
local raised = hidden + Vector3.new(0, 4, 0)
local info = TweenInfo.new(0.5)
while true do
    task.wait(2)
    TweenService:Create(spikes, info, {Position = raised}):Play()
    task.wait(1)
    TweenService:Create(spikes, info, {Position = hidden}):Play()
end`, "Script внутри закреплённой детали шипов", "Установи Anchored = true. Проверь, что шипы не перекрывают безопасную платформу. Чтобы наносить урон, добавь отдельный скрипт касания."),
  addScript("environment-day-night", "objects", "Менять день и ночь", "Плавно повторяет смену времени суток в мире Roblox.", ["окружение", "день", "ночь", "Lighting", "время"], String.raw`local Lighting = game:GetService("Lighting")
while true do
    for minute = 0, 24 * 60 do
        Lighting.ClockTime = (minute / 60) % 24
        task.wait(0.1)
    end
end`, "Script в ServerScriptService", "Уменьши или увеличь задержку task.wait, чтобы изменить скорость смены дня. Значения ClockTime идут от 0 до 24."),
  addScript("environment-rain-toggle", "objects", "Включить или выключить дождь у пульта", "Игрок подходит к пульту и нажимает E. Дождь включается или выключается, а другие скрипты могут читать общий атрибут RainOn.", ["окружение", "погода", "дождь", "ParticleEmitter", "эффект", "ProximityPrompt"], String.raw`local controller = script.Parent
local prompt = controller:WaitForChild("ProximityPrompt")
local rainArea = workspace:WaitForChild("RainArea")
local emitter = rainArea:WaitForChild("RainEmitter")
local raining = false

emitter.Enabled = false
controller.Anchored = true
prompt.Enabled = true
prompt.MaxActivationDistance = 12
prompt.RequiresLineOfSight = false
workspace:SetAttribute("RainOn", false)
prompt.ActionText = "Включить дождь"

prompt.Triggered:Connect(function()
    raining = not raining
    emitter.Enabled = raining
    workspace:SetAttribute("RainOn", raining)
    prompt.ActionText = raining and "Выключить дождь" or "Включить дождь"
end)`, "Script внутри детали-пульта", "Создай Workspace > RainController (Part). Внутрь него добавь ProximityPrompt и обычный Script с этим кодом. Затем создай Workspace > RainArea (Part) над картой: Size примерно (200, 1, 200), Anchored = true, Transparency = 1, CanCollide = false. Положи ParticleEmitter с именем RainEmitter прямо внутрь RainArea и задай ему дождевую картинку в свойстве Texture, Rate = 200, Lifetime = 2, Speed = 60, EmissionDirection = Bottom. Подойди к RainController и нажми E. Без картинки Texture частицы могут быть не видны."),
  addScript("environment-timed-bridge", "interaction", "Убирать мост через таймер", "После нажатия кнопки мост исчезает на несколько секунд и затем возвращается.", ["окружение", "мост", "таймер", "кнопка", "CanCollide"], String.raw`local button = script.Parent
local bridge = workspace:WaitForChild("TimedBridge")
local busy = false
button.Touched:Connect(function(hit)
    local model = hit:FindFirstAncestorOfClass("Model")
    if not model or not model:FindFirstChildOfClass("Humanoid") or busy then return end
    busy = true
    bridge.Transparency = 1
    bridge.CanCollide = false
    task.wait(4)
    bridge.Transparency = 0
    bridge.CanCollide = true
    busy = false
end)`, "Script внутри нажимной кнопки", "Создай мост с именем TimedBridge в Workspace. Кнопка должна быть отдельной деталью; можно заменить Touched на ProximityPrompt для взаимодействия клавишей E."),
  addScript("progress-quest-touch", "gameplay", "Завершить простое задание", "Когда игрок касается цели, добавляет ему одну завершённую задачу и выводит сообщение в Output.", ["прогресс", "задание", "квест", "IntValue", "касание"], String.raw`local Players = game:GetService("Players")
local goal = script.Parent
local completed = {}
goal.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local player = character and Players:GetPlayerFromCharacter(character)
    if not player or completed[player] then return end
    completed[player] = true
    local stats = player:FindFirstChild("leaderstats")
    local quests = stats and stats:FindFirstChild("Quests")
    if quests then quests.Value += 1 end
    print(player.Name .. " выполнил задание!")
end)`, "Script внутри цели задания", "Создай IntValue Quests внутри leaderstats. Для разных заданий используй отдельные цели или уникальные ID заданий."),
  addScript("progress-level-xp", "gameplay", "Добавить опыт и уровень", "Добавляет опыт игроку и повышает уровень, когда набран нужный порог.", ["прогресс", "опыт", "уровень", "XP", "leaderstats"], String.raw`local Players = game:GetService("Players")
Players.PlayerAdded:Connect(function(player)
    local stats = Instance.new("Folder")
    stats.Name = "leaderstats"
    stats.Parent = player
    local level = Instance.new("IntValue")
    level.Name = "Level"
    level.Value = 1
    level.Parent = stats
    local xp = Instance.new("IntValue")
    xp.Name = "XP"
    xp.Value = 0
    xp.Parent = stats
    xp.Changed:Connect(function()
        local needed = level.Value * 100
        while xp.Value >= needed do
            xp.Value -= needed
            level.Value += 1
            needed = level.Value * 100
        end
    end)
end)`, "Script в ServerScriptService", "Чтобы начислить опыт, найди игрока на сервере и прибавь число к player.leaderstats.XP.Value. Для большой игры сохраняй прогресс через DataStore."),
  addScript("progress-daily-reward", "gameplay", "Выдать ежедневную награду", "Раз в сутки добавляет монеты и записывает дату получения в DataStore.", ["прогресс", "ежедневная награда", "DataStore", "Coins", "сохранение"], String.raw`local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local store = DataStoreService:GetDataStore("DailyReward_v1")
local function dayNumber()
    return math.floor(os.time() / 86400)
end
Players.PlayerAdded:Connect(function(player)
    local key = tostring(player.UserId)
    local ok, lastDay = pcall(function() return store:GetAsync(key) end)
    if not ok or lastDay == dayNumber() then return end
    local stats = player:WaitForChild("leaderstats", 10)
    local coins = stats and stats:FindFirstChild("Coins")
    if not coins then return end
    coins.Value += 50
    pcall(function() store:SetAsync(key, dayNumber()) end)
end)`, "Script в ServerScriptService", "Включи доступ к API Services и создай Coins в leaderstats до выдачи награды. Пример использует сутки по UTC; показывай игроку уведомление только после успешной выдачи."),
  addScript("progress-save-checkpoint", "gameplay", "Сохранить чекпоинт игрока", "Запоминает номер достигнутого чекпоинта и возвращает игрока к нему после повторного входа.", ["прогресс", "чекпоинт", "DataStore", "сохранение", "возрождение"], String.raw`local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local store = DataStoreService:GetDataStore("Checkpoint_v1")
local function load(player)
    local ok, value = pcall(function() return store:GetAsync(tostring(player.UserId)) end)
    player:SetAttribute("CheckpointNumber", ok and tonumber(value) or 0)
end
Players.PlayerAdded:Connect(load)
Players.PlayerRemoving:Connect(function(player)
    local value = player:GetAttribute("CheckpointNumber") or 0
    pcall(function() store:SetAsync(player.UserId, value) end)
end)`, "Script в ServerScriptService", "Этот скрипт загружает и сохраняет номер. При касании чекпоинта обновляй player:SetAttribute(\"CheckpointNumber\", номер), а при возрождении перемещай персонажа к соответствующей точке."),
  addScript("shop-preview-item", "shop", "Показать превью товара", "Показывает картинку и описание выбранного товара в окне магазина до покупки.", ["магазин", "превью", "товар", "ImageLabel", "интерфейс"], String.raw`local preview = script.Parent:FindFirstAncestorOfClass("ScreenGui"):WaitForChild("Preview")
local products = {
    SpeedBoots = { image = "rbxassetid://1111111111", description = "Ботинки для быстрого бега" },
    BlueCape = { image = "rbxassetid://2222222222", description = "Синий плащ для персонажа" },
}
script.Parent.Activated:Connect(function()
    local item = products["SpeedBoots"]
    preview.Icon.Image = item.image
    preview.Description.Text = item.description
    preview.Visible = true
end)`, "LocalScript внутри кнопки товара", "Создай Frame Preview с ImageLabel Icon и TextLabel Description. Для каждой кнопки подставь собственное имя товара и добавь его в таблицу products."),
  addScript("shop-color-picker", "shop", "Выбрать цвет предмета", "Меняет цвет превью предмета при выборе одной из цветных кнопок магазина.", ["магазин", "цвет", "скин", "выбор", "интерфейс"], String.raw`local preview = script.Parent:FindFirstAncestorOfClass("ScreenGui"):WaitForChild("ItemPreview")
local color = script.Parent:GetAttribute("ItemColor")
if typeof(color) == "Color3" then
    preview.BackgroundColor3 = color
end`, "LocalScript внутри кнопки цвета", "Создай Frame ItemPreview. Для каждой кнопки добавь атрибут ItemColor типа Color3 через Attributes в Roblox Studio."),
  addScript("shop-confirm-buy", "shop", "Подтвердить покупку в магазине", "Сначала показывает окно подтверждения, а затем отправляет серверу запрос о выбранном товаре.", ["магазин", "покупка", "подтверждение", "RemoteEvent", "интерфейс"], String.raw`local ReplicatedStorage = game:GetService("ReplicatedStorage")
local request = ReplicatedStorage:WaitForChild("BuyItem")
local gui = script.Parent:FindFirstAncestorOfClass("ScreenGui")
local dialog = gui:WaitForChild("ConfirmPurchase")
local selectedItem = "SpeedBoots"
dialog.Visible = false
script.Parent.Activated:Connect(function()
    dialog.Visible = true
end)
dialog:WaitForChild("Cancel").Activated:Connect(function()
    dialog.Visible = false
end)
dialog:WaitForChild("Confirm").Activated:Connect(function()
    dialog.Visible = false
    request:FireServer(selectedItem)
end)`, "LocalScript внутри кнопки покупки", "Создай RemoteEvent BuyItem в ReplicatedStorage и кнопки Cancel и Confirm в окне ConfirmPurchase. Сервер обязан сам проверять цену, баланс и наличие товара."),
  addScript("shop-owned-items-save", "shop", "Сохранить купленные предметы", "Сохраняет список покупок игрока в DataStore, чтобы выданные предметы можно было вернуть при следующем входе.", ["магазин", "покупки", "сохранение", "DataStore", "инвентарь"], String.raw`local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ServerStorage = game:GetService("ServerStorage")
local store = DataStoreService:GetDataStore("OwnedItems_v1")
Players.PlayerAdded:Connect(function(player)
    local ok, owned = pcall(function() return store:GetAsync(tostring(player.UserId)) end)
    if not ok or type(owned) ~= "table" then return end
    for _, name in owned do
        local item = ServerStorage:FindFirstChild(name)
        if item and item:IsA("Tool") then item:Clone().Parent = player:WaitForChild("Backpack") end
    end
end)
local function saveOwned(player, itemName)
    pcall(function()
        store:UpdateAsync(tostring(player.UserId), function(old)
            old = type(old) == "table" and old or {}
            if not table.find(old, itemName) then table.insert(old, itemName) end
            return old
        end)
    end)
end
ServerStorage:WaitForChild("PurchaseConfirmed").Event:Connect(function(player, itemName)
    if typeof(player) == "Instance" and player:IsA("Player") and type(itemName) == "string" and ServerStorage:FindFirstChild(itemName) then
        saveOwned(player, itemName)
    end
end)`, "Script в ServerScriptService", "Добавь BindableEvent PurchaseConfirmed в ServerStorage, рядом с шаблонами Tool. Серверный обработчик магазина вызывает PurchaseConfirmed:Fire(player, itemName) только после проверки оплаты. Не принимай список покупок от клиента."),
);

scripts.push(
  addScript("ui-minimap-marker", "ui", "Показать игрока на мини-карте", "Двигает значок игрока по мини-карте, сопоставляя его координаты X и Z с границами игровой зоны.", ["интерфейс", "мини-карта", "позиция", "игрок", "ViewportSize"], String.raw`local player = game:GetService("Players").LocalPlayer
local map = script.Parent:WaitForChild("MapArea")
local marker = map:WaitForChild("PlayerMarker")
local minX, maxX = -250, 250
local minZ, maxZ = -250, 250
game:GetService("RunService").RenderStepped:Connect(function()
    local character = player.Character
    local root = character and character:FindFirstChild("HumanoidRootPart")
    if not root then return end
    local x = math.clamp((root.Position.X - minX) / (maxX - minX), 0, 1)
    local y = math.clamp((root.Position.Z - minZ) / (maxZ - minZ), 0, 1)
    marker.Position = UDim2.fromScale(x, y)
end)`, "LocalScript внутри ScreenGui мини-карты", "Создай Frame MapArea с изображением карты и дочерним ImageLabel PlayerMarker. Измени границы minX, maxX, minZ и maxZ под размеры своей карты. Скрипт показывает только положение игрока; картинку карты добавь самостоятельно."),
  addScript("ui-stamina-sprint", "ui", "Бег с полоской выносливости", "Удерживание Shift ускоряет персонажа и расходует выносливость; после отпускания энергия постепенно восстанавливается.", ["интерфейс", "выносливость", "бег", "Shift", "полоска"], String.raw`local UserInputService = game:GetService("UserInputService")
local player = game:GetService("Players").LocalPlayer
local fill = script.Parent:WaitForChild("StaminaBar"):WaitForChild("Fill")
local stamina, maxStamina = 100, 100
local sprinting = false
local function isShift(input)
    return input.KeyCode == Enum.KeyCode.LeftShift or input.KeyCode == Enum.KeyCode.RightShift
end
UserInputService.InputBegan:Connect(function(input)
    if isShift(input) and not UserInputService:GetFocusedTextBox() then sprinting = true end
end)
UserInputService.InputEnded:Connect(function(input)
    if isShift(input) then sprinting = false end
end)
game:GetService("RunService").RenderStepped:Connect(function(dt)
    local character = player.Character
    local humanoid = character and character:FindFirstChildOfClass("Humanoid")
    if humanoid then
        if sprinting and stamina > 0 then
            stamina = math.max(0, stamina - 25 * dt)
            humanoid.WalkSpeed = 24
        else
            stamina = math.min(maxStamina, stamina + 15 * dt)
            humanoid.WalkSpeed = 16
            if stamina <= 0 then sprinting = false end
        end
    end
    fill.Size = UDim2.new(stamina / maxStamina, 0, 1, 0)
end)`, "LocalScript внутри ScreenGui", "Создай StaminaBar с дочерним Frame Fill. Это учебный локальный пример: в соревновательной игре скорость и запас выносливости нужно проверять и менять на сервере."),
  addScript("ui-mobile-settings", "ui", "Подстроить меню настроек для телефона", "Уменьшает меню на узком экране и переключает настройки через кнопки, удобные для касания.", ["интерфейс", "телефон", "настройки", "UIScale", "Activated"], String.raw`local camera = workspace.CurrentCamera
local panel = script.Parent:WaitForChild("SettingsPanel")
local scale = panel:FindFirstChildOfClass("UIScale") or Instance.new("UIScale")
scale.Parent = panel
local function resize()
    scale.Scale = camera.ViewportSize.X < 700 and 0.8 or 1
end
camera:GetPropertyChangedSignal("ViewportSize"):Connect(resize)
resize()
panel:WaitForChild("CloseButton").Activated:Connect(function()
    panel.Visible = false
end)
panel:WaitForChild("MusicButton").Activated:Connect(function()
    local sound = game:GetService("SoundService")
    sound.Volume = sound.Volume > 0 and 0 or 0.5
end)`, "LocalScript внутри ScreenGui", "Создай SettingsPanel, CloseButton и MusicButton. Используй Activated, чтобы кнопка работала мышью, касанием и геймпадом. Связанный пример громкости находится в разделе интерфейса."),
  addScript("inventory-swap-slots", "inventory", "Менять предметы местами в ячейках", "Перетаскивание меняет местами названия и картинки двух ячеек собственного инвентаря.", ["инвентарь", "перетаскивание", "ячейки", "ImageButton", "предметы"], String.raw`local UserInputService = game:GetService("UserInputService")
local grid = script.Parent
local cells = {}
for _, cell in grid:GetChildren() do
    if cell:IsA("ImageButton") then table.insert(cells, cell) end
end
local function getCellAt(position)
    for _, cell in cells do
        local p, s = cell.AbsolutePosition, cell.AbsoluteSize
        if position.X >= p.X and position.X <= p.X + s.X and position.Y >= p.Y and position.Y <= p.Y + s.Y then return cell end
    end
end
for _, cell in cells do
    cell.InputEnded:Connect(function(input)
        if input.UserInputType ~= Enum.UserInputType.MouseButton1 and input.UserInputType ~= Enum.UserInputType.Touch then return end
        local target = getCellAt(input.Position)
        if not target or target == cell then return end
        cell.ItemName.Value, target.ItemName.Value = target.ItemName.Value, cell.ItemName.Value
        cell.Image, target.Image = target.Image, cell.Image
    end)
end`, "LocalScript внутри Frame ItemGrid", "Создай несколько ImageButton-ячеек. В каждой ячейке добавь StringValue ItemName и задай Image. Пример переставляет только видимые данные интерфейса; реальное содержимое инвентаря должен хранить и проверять сервер."),
  addScript("progress-skill-unlock", "gameplay", "Открыть навык за очки", "Сервер проверяет стоимость и предварительный навык, прежде чем открыть новый узел дерева навыков.", ["прогресс", "дерево навыков", "очки навыков", "RemoteEvent", "сервер"], String.raw`local ReplicatedStorage = game:GetService("ReplicatedStorage")
local request = ReplicatedStorage:WaitForChild("UnlockSkill")
local skills = { DoubleJump = { cost = 2, needs = "" }, Dash = { cost = 3, needs = "DoubleJump" } }
request.OnServerEvent:Connect(function(player, skillName)
    local skill = skills[skillName]
    local stats = player:FindFirstChild("leaderstats")
    local points = stats and stats:FindFirstChild("SkillPoints")
    if not skill or not points or points.Value < skill.cost then return end
    if skill.needs ~= "" and player:GetAttribute("Skill_" .. skill.needs) ~= true then return end
    if player:GetAttribute("Skill_" .. skillName) then return end
    points.Value -= skill.cost
    player:SetAttribute("Skill_" .. skillName, true)
end)`, "Script в ServerScriptService", "Создай RemoteEvent UnlockSkill в ReplicatedStorage и IntValue SkillPoints у игрока. Кнопка навыка вызывает UnlockSkill:FireServer(\"DoubleJump\"). Сервер сам проверяет очки и связи в дереве."),
  addScript("progress-skill-button", "gameplay", "Кнопка просит открыть навык", "Передаёт серверу имя выбранного навыка; проверка и списание очков выполняются связанным серверным скриптом.", ["прогресс", "дерево навыков", "кнопка", "RemoteEvent", "интерфейс"], String.raw`local request = game:GetService("ReplicatedStorage"):WaitForChild("UnlockSkill")
script.Parent.Activated:Connect(function()
    request:FireServer("DoubleJump")
end)`, "LocalScript внутри кнопки навыка", "Поставь рядом серверный пример «Открыть навык за очки». Для другой кнопки замени DoubleJump на имя другого навыка из серверной таблицы."),
  addScript("progress-award-badge", "gameplay", "Выдать значок за достижение цели", "Когда игрок касается финиша, Roblox выдаёт ему выбранный значок достижений.", ["прогресс", "достижение", "BadgeService", "финиш", "награда"], String.raw`local Players = game:GetService("Players")
local BadgeService = game:GetService("BadgeService")
local BADGE_ID = 1234567890
local busy = {}
script.Parent.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local player = character and Players:GetPlayerFromCharacter(character)
    if not player or busy[player] then return end
    busy[player] = true
    local ok, hasBadge = pcall(function() return BadgeService:UserHasBadgeAsync(player.UserId, BADGE_ID) end)
    if ok and not hasBadge then
        pcall(function() BadgeService:AwardBadgeAsync(player.UserId, BADGE_ID) end)
    end
    task.wait(2)
    busy[player] = nil
end)`, "Script внутри финишной детали", "Создай значок в панели Creator Dashboard и замени BADGE_ID на его число. Опубликуй игру и проверь, что значок принадлежит создателю игры."),
  addScript("progress-daily-streak", "gameplay", "Продолжить серию ежедневных наград", "Увеличивает серию дней и выдаёт монеты; если день пропущен, серия начинается заново.", ["прогресс", "серия", "ежедневная награда", "DataStore", "Coins"], String.raw`local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local store = DataStoreService:GetDataStore("DailyStreak_v1")
local function today() return math.floor(os.time() / 86400) end
Players.PlayerAdded:Connect(function(player)
    local key = tostring(player.UserId)
    local ok, data = pcall(function() return store:GetAsync(key) end)
    if not ok then return end
    data = type(data) == "table" and data or { day = -2, streak = 0 }
    if data.day == today() then return end
    local streak = data.day == today() - 1 and data.streak + 1 or 1
    local stats = player:WaitForChild("leaderstats", 10)
    local coins = stats and stats:FindFirstChild("Coins")
    if not coins then return end
    local saved = pcall(function() store:SetAsync(key, { day = today(), streak = streak }) end)
    if not saved then return end
    coins.Value += 25 * math.min(streak, 7)
    player:SetAttribute("DailyStreak", streak)
end)`, "Script в ServerScriptService", "Включи Studio Access to API Services и создай Coins в leaderstats заранее. Награда зависит от числа дней подряд и ограничена семью днями."),
  addScript("progress-checkpoint-respawn", "gameplay", "Возрождать у сохранённого чекпоинта", "Загружает номер этапа игрока и переносит его к соответствующей точке после появления персонажа.", ["прогресс", "чекпоинт", "DataStore", "возрождение", "сохранение"], String.raw`local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local store = DataStoreService:GetDataStore("SavedStage_v1")
local stages = workspace:WaitForChild("Checkpoints")
Players.PlayerAdded:Connect(function(player)
    local ok, stageNumber = pcall(function() return store:GetAsync(tostring(player.UserId)) end)
    player:SetAttribute("StageNumber", ok and tonumber(stageNumber) or 1)
    player.CharacterAdded:Connect(function(character)
        task.wait(0.2)
        local spawnPart = stages:FindFirstChild("Stage" .. tostring(player:GetAttribute("StageNumber")))
        if spawnPart then character:PivotTo(spawnPart.CFrame + Vector3.new(0, 4, 0)) end
    end)
end)`, "Script в ServerScriptService", "Создай Workspace > Checkpoints и детали Stage1, Stage2 и далее. Вместе используй «Сохранить касание чекпоинта»: он обновляет StageNumber и DataStore."),
  addScript("progress-checkpoint-touch-save", "gameplay", "Сохранить касание чекпоинта", "Записывает номер достигнутого этапа в атрибут игрока и DataStore для связанного скрипта возрождения.", ["прогресс", "чекпоинт", "сохранение", "DataStore", "касание"], String.raw`local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local store = DataStoreService:GetDataStore("SavedStage_v1")
local checkpoint = script.Parent
local number = checkpoint:GetAttribute("StageNumber")
checkpoint.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local player = character and Players:GetPlayerFromCharacter(character)
    if not player or type(number) ~= "number" or number <= (player:GetAttribute("StageNumber") or 1) then return end
    player:SetAttribute("StageNumber", number)
    pcall(function() store:SetAsync(tostring(player.UserId), number) end)
end)`, "Script внутри каждой точки Checkpoints", "На каждой точке создай числовой атрибут StageNumber, например 2. Совмести имя детали с ним: Stage2. Положи рядом серверный пример «Возрождать у сохранённого чекпоинта»."),
  addScript("world-npc-dialogue", "interaction", "Показать диалог NPC рядом с ним", "При нажатии E открывает собственное окно и показывает фразу, записанную в атрибуте ProximityPrompt.", ["окружение", "NPC", "диалог", "ProximityPrompt", "интерфейс"], String.raw`local prompt = script.Parent:WaitForChild("ProximityPrompt")
local gui = game:GetService("Players").LocalPlayer:WaitForChild("PlayerGui"):WaitForChild("DialogueGui")
local panel = gui:WaitForChild("Panel")
local text = panel:WaitForChild("DialogueText")
panel.Visible = false
prompt.Triggered:Connect(function()
    text.Text = prompt:GetAttribute("Dialogue") or "Привет!"
    panel.Visible = true
end)
panel:WaitForChild("CloseButton").Activated:Connect(function()
    panel.Visible = false
end)`, "LocalScript в StarterPlayerScripts", "Добавь ProximityPrompt к NPC и строковый атрибут Dialogue с текстом. Создай StarterGui > DialogueGui > Panel > DialogueText и CloseButton. Для нескольких NPC можно менять атрибут у каждого Prompt."),
  addScript("world-keycard-door", "interaction", "Открыть дверь ключ-картой", "Открывает дверь по E, только если у игрока есть Tool с именем BlueKeycard в руках или рюкзаке.", ["окружение", "дверь", "ключ-карта", "Tool", "ProximityPrompt"], String.raw`local prompt = script.Parent:WaitForChild("ProximityPrompt")
local door = script.Parent
local opened = false
prompt.Triggered:Connect(function(player)
    if opened then return end
    local backpack = player:FindFirstChild("Backpack")
    local hasCard = (backpack and backpack:FindFirstChild("BlueKeycard")) or (player.Character and player.Character:FindFirstChild("BlueKeycard"))
    if not hasCard then return end
    opened = true
    door.CanCollide = false
    door.Transparency = 0.7
    prompt.Enabled = false
end)`, "Script внутри двери вместе с ProximityPrompt", "Создай Tool BlueKeycard и выдай его игроку. Добавь ProximityPrompt в дверь. Сервер проверяет рюкзак и персонажа, поэтому клиент не может просто включить проход."),
  addScript("world-random-event", "objects", "Запускать случайное событие карты", "Раз в некоторое время выбирает событие и записывает его название в общий атрибут для других скриптов и интерфейса.", ["окружение", "случайное событие", "карта", "онлайн", "Lighting"], String.raw`local events = { "Спокойно", "Туман", "Ускорение", "Дождь" }
local Lighting = game:GetService("Lighting")
while true do
    task.wait(30)
    local eventName = events[math.random(1, #events)]
    workspace:SetAttribute("WorldEvent", eventName)
    Lighting.FogEnd = eventName == "Туман" and 80 or 100000
    print("Событие карты: " .. eventName)
end`, "Script в ServerScriptService", "Другой скрипт или LocalScript может следить за workspace:GetAttributeChangedSignal(\"WorldEvent\") и показывать название игрокам. Здесь Туман реально меняет дальность видимости."),
  addScript("world-safe-zone", "interaction", "Защитить игрока в безопасной зоне", "Пока персонаж находится внутри зоны, его атрибут SafeZone включён; уронные скрипты могут это учитывать.", ["окружение", "безопасная зона", "урон", "персонаж", "онлайн"], String.raw`local Players = game:GetService("Players")
local zone = script.Parent
local inside = {}
while true do
    local nowInside = {}
    for _, part in workspace:GetPartsInPart(zone) do
        local character = part:FindFirstAncestorOfClass("Model")
        local player = character and Players:GetPlayerFromCharacter(character)
        if player then nowInside[player] = character end
    end
    for player, character in nowInside do character:SetAttribute("SafeZone", true) end
    for player, character in inside do
        if not nowInside[player] and character.Parent then character:SetAttribute("SafeZone", false) end
    end
    inside = nowInside
    task.wait(0.2)
end)`, "Script внутри прозрачной детали зоны", "Поставь Anchored = true, CanCollide = false, CanQuery = true и Transparency = 1. Связанный скрипт «Не наносить урон в безопасной зоне» проверяет атрибут SafeZone."),
  addScript("world-safe-zone-damage", "interaction", "Не наносить урон в безопасной зоне", "Пример урона сначала проверяет атрибут SafeZone, чтобы защищённые игроки не получали повреждений.", ["окружение", "безопасная зона", "урон", "Humanoid", "проверка"], String.raw`local lava = script.Parent
local busy = {}
lava.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local humanoid = character and character:FindFirstChildOfClass("Humanoid")
    if not humanoid or character:GetAttribute("SafeZone") == true or busy[character] then return end
    busy[character] = true
    humanoid:TakeDamage(10)
    task.wait(1)
    busy[character] = nil
end)`, "Script внутри лавы или уронной детали", "Положи отдельно скрипт зоны в безопасную область. Этот скрипт внутри опасности проверяет установленный им атрибут и наносит урон раз в секунду."),
  addScript("round-manager", "multiplayer", "Управлять раундами лобби и арены", "Ждёт игроков, запускает отсчёт, переносит участников на арену и объявляет победителя последнего оставшегося игрока.", ["онлайн", "лобби", "раунд", "арена", "победитель", "телепорт"], String.raw`local Players = game:GetService("Players")
local MIN_PLAYERS, WAIT_TIME, ROUND_TIME = 2, 10, 90
local lobby = workspace:WaitForChild("LobbySpawn")
local spawns = workspace:WaitForChild("ArenaSpawns"):GetChildren()
local alive = {}
Players.PlayerAdded:Connect(function(player)
    player:SetAttribute("RoundAlive", false)
    player.CharacterAdded:Connect(function(character)
        if workspace:GetAttribute("RoundStatus") == "Игра" and player:GetAttribute("RoundAlive") ~= true then
            task.wait(0.1)
            character:PivotTo(lobby.CFrame + Vector3.new(0, 4, 0))
        end
    end)
end)
local function setState(state, seconds, message)
    workspace:SetAttribute("RoundStatus", state)
    workspace:SetAttribute("RoundSeconds", seconds or 0)
    workspace:SetAttribute("RoundMessage", message or state)
end
local function alivePlayers()
    local list = {}
    for player in alive do if player.Parent == Players then table.insert(list, player) end end
    return list
end
local function sendTo(player, part)
    if player.Character then player.Character:PivotTo(part.CFrame + Vector3.new(0, 4, 0)) end
end
local function runRound()
    table.clear(alive)
    local participants = Players:GetPlayers()
    for _, player in participants do
        alive[player] = true
        player:SetAttribute("RoundAlive", true)
    end
    for index, player in participants do
        local spawnPart = spawns[((index - 1) % #spawns) + 1]
        sendTo(player, spawnPart)
        local humanoid = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
        if humanoid then humanoid.Died:Once(function() alive[player] = nil; player:SetAttribute("RoundAlive", false) end) end
    end
    setState("Игра", ROUND_TIME, "Раунд начался!")
    for seconds = ROUND_TIME, 1, -1 do
        local remaining = alivePlayers()
        if #remaining <= 1 then break end
        setState("Игра", seconds, "Игроков осталось: " .. #remaining)
        task.wait(1)
    end
    local remaining = alivePlayers()
    local winner = #remaining == 1 and remaining[1] or nil
    if winner then
        winner:SetAttribute("RoundWins", (winner:GetAttribute("RoundWins") or 0) + 1)
        setState("Итоги", 5, "Победитель: " .. winner.DisplayName)
    else
        setState("Итоги", 5, "Раунд завершён без победителя")
    end
    task.wait(5)
    for _, player in participants do
        if player.Parent == Players then
            alive[player] = nil
            player:SetAttribute("RoundAlive", true)
            sendTo(player, lobby)
        end
    end
end
while true do
    while #Players:GetPlayers() < MIN_PLAYERS do setState("Ожидание", 0, "Ждём игроков: " .. #Players:GetPlayers() .. "/" .. MIN_PLAYERS); task.wait(1) end
    local cancelled = false
    for seconds = WAIT_TIME, 1, -1 do
        if #Players:GetPlayers() < MIN_PLAYERS then cancelled = true; break end
        setState("Старт", seconds, "Начало через " .. seconds)
        task.wait(1)
    end
    if not cancelled then runRound() end
end`, "Script в ServerScriptService", "Создай Workspace > LobbySpawn, папку ArenaSpawns и положи в неё хотя бы одну Anchored деталь для появления на арене. Добавь LocalScript «Показать состояние раунда» в StarterGui. Для теста включи Test > Start Server и добавь минимум двух игроков."),
  addScript("round-status-ui", "multiplayer", "Показать состояние раунда", "Обновляет текст интерфейса, когда сервер объявляет ожидание, отсчёт, игру или победителя.", ["онлайн", "раунд", "интерфейс", "атрибут", "TextLabel"], String.raw`local label = script.Parent
local function update()
    local message = workspace:GetAttribute("RoundMessage") or "Ожидаем сервер..."
    local seconds = workspace:GetAttribute("RoundSeconds") or 0
    label.Text = seconds > 0 and (message .. " — " .. seconds) or message
end
workspace:GetAttributeChangedSignal("RoundMessage"):Connect(update)
workspace:GetAttributeChangedSignal("RoundSeconds"):Connect(update)
update()`, "LocalScript внутри TextLabel", "Поставь рядом Script «Управлять раундами лобби и арены». Он обновляет атрибуты RoundMessage и RoundSeconds для всех клиентов."),
  addScript("round-spectator-camera", "multiplayer", "Следить за игроками после выбывания", "Когда сервер помечает игрока выбывшим, камера переключается на живого участника и следит за ним.", ["онлайн", "наблюдатель", "спектатор", "камера", "раунд"], String.raw`local Players = game:GetService("Players")
local player = Players.LocalPlayer
local camera = workspace.CurrentCamera
local function spectate()
    if player:GetAttribute("RoundAlive") ~= false then return end
    while player:GetAttribute("RoundAlive") == false do
        local target
        for _, other in Players:GetPlayers() do
            if other ~= player and other:GetAttribute("RoundAlive") == true and other.Character then
                target = other.Character:FindFirstChildOfClass("Humanoid")
                if target then break end
            end
        end
        if target then camera.CameraSubject = target end
        task.wait(1)
    end
    local character = player.Character
    if character then camera.CameraSubject = character:FindFirstChildOfClass("Humanoid") end
end
player:GetAttributeChangedSignal("RoundAlive"):Connect(spectate)`, "LocalScript в StarterPlayerScripts", "Для этого примера серверный менеджер раунда должен ставить RoundAlive = true участникам и false выбывшим. После раунда верни камеру на своего персонажа."),
  addScript("round-scoreboard", "multiplayer", "Показать таблицу результатов", "Строит простой список игроков и их числа побед из атрибута RoundWins.", ["онлайн", "таблица результатов", "победы", "игроки", "интерфейс"], String.raw`local Players = game:GetService("Players")
local list = script.Parent:WaitForChild("Rows")
local template = list:WaitForChild("RowTemplate")
local watchers = {}
local function refresh()
    for _, connection in watchers do connection:Disconnect() end
    table.clear(watchers)
    for _, row in list:GetChildren() do
        if row:IsA("TextLabel") and row ~= template then row:Destroy() end
    end
    for _, player in Players:GetPlayers() do
        local row = template:Clone()
        row.Visible = true
        row.Text = player.DisplayName .. " — побед: " .. (player:GetAttribute("RoundWins") or 0)
        row.Parent = list
        table.insert(watchers, player:GetAttributeChangedSignal("RoundWins"):Connect(refresh))
    end
end
template.Visible = false
Players.PlayerAdded:Connect(refresh)
Players.PlayerRemoving:Connect(refresh)
refresh()`, "LocalScript внутри ScreenGui результатов", "Создай ScrollingFrame Rows и TextLabel RowTemplate. Атрибут RoundWins увеличивает серверный пример раундов; для постоянного рекорда добавь DataStore."),
  addScript("shop-skin-preview-favorites", "shop", "Просмотреть скин и добавить в избранное", "Показывает выбранную модель в ViewportFrame и позволяет помечать её как избранную.", ["магазин", "скин", "предпросмотр", "избранное", "ViewportFrame"], String.raw`local ReplicatedStorage = game:GetService("ReplicatedStorage")
local gui = script.Parent:FindFirstAncestorOfClass("ScreenGui")
local viewport = gui:WaitForChild("SkinPreview")
local world = viewport:FindFirstChildOfClass("WorldModel") or Instance.new("WorldModel", viewport)
local camera = Instance.new("Camera")
camera.Parent = viewport
viewport.CurrentCamera = camera
local favorite = {}
local selected = "BlueNinja"
local function showSkin(name)
    world:ClearAllChildren()
    local model = ReplicatedStorage:WaitForChild("SkinModels"):FindFirstChild(name)
    if not model then return end
    local clone = model:Clone()
    clone.Parent = world
    local box = clone:GetExtentsSize()
    camera.CFrame = CFrame.new(Vector3.new(0, box.Y * 0.5, box.Magnitude * 1.4), Vector3.new(0, box.Y * 0.5, 0))
    selected = name
end
showSkin(selected)
gui:WaitForChild("FavoriteButton").Activated:Connect(function()
    favorite[selected] = not favorite[selected]
    gui.FavoriteButton.Text = favorite[selected] and "★ В избранном" or "☆ В избранное"
end)
gui:WaitForChild("BuyButton").Activated:Connect(function() game:GetService("ReplicatedStorage"):WaitForChild("BuySkin"):FireServer(selected) end)
gui:WaitForChild("NextSkin").Activated:Connect(function() showSkin("RedNinja") end)`, "LocalScript внутри ScreenGui магазина", "Создай ReplicatedStorage > SkinModels с моделями BlueNinja и RedNinja. Добавь ViewportFrame SkinPreview и кнопки FavoriteButton, BuyButton и NextSkin. Сейчас избранное хранится на время сессии; серверную покупку подключает связанный пример ниже."),
  addScript("shop-secure-skin-purchase", "shop", "Проверить и сохранить покупку скина", "Сервер берёт цену из своего списка, проверяет Coins и сохраняет купленный скин, не доверяя цене от интерфейса.", ["магазин", "скин", "покупка", "сервер", "DataStore", "безопасность"], String.raw`local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local DataStoreService = game:GetService("DataStoreService")
local buy = ReplicatedStorage:WaitForChild("BuySkin")
local store = DataStoreService:GetDataStore("OwnedSkins_v1")
local prices = { BlueNinja = 100, RedNinja = 150 }
local purchasing = {}
Players.PlayerAdded:Connect(function(player)
    local ok, owned = pcall(function() return store:GetAsync(tostring(player.UserId)) end)
    if not ok or type(owned) ~= "table" then return end
    for _, skinName in owned do
        if prices[skinName] then player:SetAttribute("OwnedSkin_" .. skinName, true) end
    end
end)
buy.OnServerEvent:Connect(function(player, skinName)
    if purchasing[player] then return end
    purchasing[player] = true
    local function finish() purchasing[player] = nil end
    local price = type(skinName) == "string" and prices[skinName]
    local stats = player:FindFirstChild("leaderstats")
    local coins = stats and stats:FindFirstChild("Coins")
    if not price or not coins or coins.Value < price then finish(); return end
    local key = tostring(player.UserId)
    local ok, owned = pcall(function() return store:GetAsync(key) end)
    if not ok then finish(); return end
    owned = type(owned) == "table" and owned or {}
    if table.find(owned, skinName) then finish(); return end
    coins.Value -= price
    table.insert(owned, skinName)
    local saved = pcall(function() store:SetAsync(key, owned) end)
    if saved then player:SetAttribute("OwnedSkin_" .. skinName, true) else coins.Value += price end
    finish()
end)`, "Script в ServerScriptService", "Создай RemoteEvent BuySkin в ReplicatedStorage, Coins в leaderstats и включи API Services для сохранения. Кнопка клиента должна вызывать BuySkin:FireServer(имяСкина); никогда не передавай цену с клиента."),
);

scripts.push(
  addScript("character-remove-corpse", "character", "Убрать тело игрока после смерти", "Удаляет персонажа через несколько секунд после смерти, чтобы тела не оставались на карте.", ["персонаж", "смерть", "тело", "труп", "убрать", "Debris"], "Script в ServerScriptService", String.raw`local Players = game:GetService("Players")
local Debris = game:GetService("Debris")
local CLEANUP_DELAY = 3

local function watchCharacter(character)
    local humanoid = character:WaitForChild("Humanoid")
    humanoid.Died:Connect(function()
        Debris:AddItem(character, CLEANUP_DELAY)
    end)
end

local function watchPlayer(player)
    player.CharacterAdded:Connect(watchCharacter)
    if player.Character then
        watchCharacter(player.Character)
    end
end

Players.PlayerAdded:Connect(watchPlayer)
for _, player in ipairs(Players:GetPlayers()) do
    watchPlayer(player)
end`, "Explorer: ServerScriptService > Script. Добавь обычный Script в ServerScriptService — он будет убирать тела всех игроков. При смерти Roblox удалит персонажа через 3 секунды. Чтобы изменить время, поменяй число 3 в CLEANUP_DELAY."),
);

const scriptConnections = {
  "progress-skill-unlock": ["progress-skill-button"],
  "progress-skill-button": ["progress-skill-unlock"],
  "progress-checkpoint-respawn": ["progress-checkpoint-touch-save"],
  "progress-checkpoint-touch-save": ["progress-checkpoint-respawn"],
  "progress-daily-streak": ["leaderstats"],
  "world-safe-zone": ["world-safe-zone-damage"],
  "world-safe-zone-damage": ["world-safe-zone"],
  "round-manager": ["round-status-ui", "round-spectator-camera", "round-scoreboard", "online-balanced-teams"],
  "round-status-ui": ["round-manager"],
  "round-spectator-camera": ["round-manager"],
  "round-scoreboard": ["round-manager"],
  "shop-skin-preview-favorites": ["shop-secure-skin-purchase"],
  "shop-secure-skin-purchase": ["shop-skin-preview-favorites"],
};

const nav = document.querySelector("#category-nav");
const grid = document.querySelector("#script-grid");
const searchInput = document.querySelector("#script-search");
const resultCount = document.querySelector("#result-count");
const activeFilters = document.querySelector("#active-filters");
const emptyState = document.querySelector("#empty-state");
const currentSection = document.querySelector("#current-section");
const toast = document.querySelector("#toast");
let activeCategory = "all";
let toastTimer;

const normalize = (value) => value.toLocaleLowerCase("ru-RU").replaceAll("ё", "е").trim();
const categoryById = (id) => categories.find((category) => category.id === id);
const countFor = (id) => id === "all" ? scripts.length : scripts.filter((script) => script.category === id).length;

function renderNavigation() {
  nav.innerHTML = categories.map((category) => `
    <button class="category-button ${activeCategory === category.id ? "active" : ""}" data-category="${category.id}" aria-pressed="${activeCategory === category.id}">
      <span class="category-icon" aria-hidden="true">${category.icon}</span>
      <span class="category-name">${category.name}</span>
      <span class="category-count">${countFor(category.id)}</span>
    </button>
  `).join("");
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char]);
}

const guideTermLinks = [
  { pattern: /\b(CameraMode|LockFirstPerson|Classic)\b/gi, page: "camera.html" },
  { pattern: /\b(StarterCharacterScripts|Character model|Humanoid|WalkSpeed|JumpPower|MaxHealth)\b/gi, page: "character.html" },
  { pattern: /\b(Tool|Backpack|Handle|EquipTool|UnequipTools)\b/gi, page: "inventory.html" },
  { pattern: /\b(RemoteEvent|OnServerEvent|OnClientEvent|FireServer|FireAllClients)\b/gi, page: "multiplayer.html" },
  { pattern: /\b(MarketplaceService|ProcessReceipt|Robux|Game Pass|GamePass|Developer Product|Developer Products|DataStore|UpdateAsync)\b/gi, page: "shop.html" },
  { pattern: /\b(Anchored|CanCollide|CanTouch|Transparency|Part|SpawnLocation)\b/gi, page: "parts.html" },
  { pattern: /\b(LocalScript|Script|ServerScriptService|StarterPlayerScripts|StarterGui|Workspace)\b/gi, page: "scripts.html" },
  { pattern: /\b(leaderstats|IntValue|Coins|Wins|Lives)\b/gi, page: "leaderboard.html" },
  { pattern: /\b(Touched|ClickDetector|ProximityPrompt)\b/gi, page: "interactions.html" },
  { pattern: /\b(TweenService|RunService|Vector3|CFrame|PointLight|SoundId|Sound)\b/gi, page: "objects.html" },
  { pattern: /\b(ScreenGui|TextLabel|TextButton|ImageButton|ImageLabel|Frame|Image|ScaleType|UIScale|Activated|Asset Manager)\b/gi, page: "interface.html" },
  { pattern: /\b(Health|Humanoid|здоровье|полоска здоровья|пауза|громкость|уведомление)\b/gi, page: "interface.html" },
  { pattern: /\b(Tool|Backpack|ServerStorage|инвентарь|ячейка|предмет)\b/gi, page: "inventory.html" },
  { pattern: /\b(DataStore|сохранение|опыт|уровень|задание|чекпоинт|Coins)\b/gi, page: "leaderboard.html" },
  { pattern: /\b(SocialService|RemoteEvent|раунд|команда|онлайн)\b/gi, page: "multiplayer.html" },
  { pattern: /\b(RoundStatus|RoundAlive|RoundWins|ArenaSpawns|LobbySpawn|раунд|лобби|арена|спектатор|победитель)\b/gi, page: "rounds.html" },
  { pattern: /\b(BadgeService|SkillPoints|DailyStreak|StageNumber|достижение|навык|ежедневная награда)\b/gi, page: "progression.html" },
  { pattern: /\b(SafeZone|WorldEvent|ProximityPrompt|NPC|ключ-карта|погода|безопасная зона)\b/gi, page: "world.html" },
  { pattern: /\b(Lighting|ParticleEmitter|TweenService|погода|шипы|мост)\b/gi, page: "objects.html" },
  { pattern: /\b(магазин|покупка|товар|DataStore|скин)\b/gi, page: "shop.html" },
];

function linkGuideTerms(value) {
  let html = escapeHtml(value);
  const links = [];
  for (const { pattern, page } of guideTermLinks) {
    html = html.replace(pattern, (term) => {
      const token = `__SCRIPTBOX_GUIDE_LINK_${links.length}__`;
      links.push('<a class="guide-link" href="guides/' + page + '">' + term + "</a>");
      return token;
    });
  }
  links.forEach((link, index) => { html = html.replace(`__SCRIPTBOX_GUIDE_LINK_${index}__`, link); });
  return html;
}

function exactPlacement(script) {
  const placement = script.placement || "Script внутри объекта";
  const local = /LocalScript/i.test(placement);
  const kind = local ? "LocalScript" : "Script";
  if (/StarterCharacterScripts/i.test(placement) || (script.category === "character" && /Character model/i.test(placement))) {
    return `Explorer: StarterPlayer > StarterCharacterScripts > ${kind}. Roblox добавляет этот скрипт к каждому новому персонажу после появления и возрождения.`;
  }
  if (/StarterPlayerScripts/i.test(placement)) return `Explorer: StarterPlayer > StarterPlayerScripts > ${kind}. Добавь его сюда, если он управляет камерой, клавишами или действиями игрока.`;
  if (/ServerScriptService/i.test(placement)) return "Explorer: ServerScriptService > Script. Нужен обычный Script, потому что это общее серверное правило игры.";
  if (/StarterGui/i.test(placement) || (/LocalScript/i.test(placement) && scriptCategoryLooksLikeUi(placement))) {
    const element = /TextLabel/i.test(placement) ? "TextLabel" : /ImageButton/i.test(placement) ? "ImageButton" : /TextButton|кноп/i.test(placement) ? "TextButton" : /Frame/i.test(placement) ? "Frame" : /ScreenGui/i.test(placement) ? "ScreenGui" : "элемент интерфейса";
    const parent = element === "ScreenGui" ? "StarterGui > ScreenGui" : `StarterGui > ScreenGui > ${element}`;
    return `Explorer: ${parent} > LocalScript. Положи LocalScript прямо внутрь этого элемента, если код использует script.Parent.`;
  }
  if (/внутри|в объекте|нажимаемой детали/i.test(placement)) return `Explorer: Workspace > [нужная деталь карты] > ${kind}. Положи скрипт внутрь той детали, на которую игрок наступает или нажимает.`;
  return `Explorer: ${placement}. Создай скрипт указанного типа и помести его внутрь указанного объекта или раздела.`;
}

function referencedNames(code) {
  const found = new Set();
  for (const match of code.matchAll(/(?:WaitForChild|FindFirstChild)\(["']([^"']+)["']\)/g)) found.add(match[1]);
  for (const match of code.matchAll(/\bworkspace\.([A-Za-z_][A-Za-z0-9_]*)/g)) found.add(match[1]);
  return [...found];
}

function editableLines(code) {
  const pattern = /\b(?:WalkSpeed|JumpPower|MaxHealth|Health|Transparency|Brightness|Volume|Rate|Lifetime|Position|Size|Color|Text|Image|Value|Enabled|task\.wait|Vector3\.new|Color3\.fromRGB|TweenInfo\.new|math\.random)\b/;
  return code.split("\n").map((line) => line.trim()).filter((line) => line && !/\bfunction\b/.test(line) && pattern.test(line) && /=|\(/.test(line)).slice(0, 4);
}

function scriptCard(script) {
  const category = categoryById(script.category);
  const related = (scriptConnections[script.id] || []).map((id) => scripts.find((item) => item.id === id)).filter(Boolean);
  const names = referencedNames(script.code);
  const changes = editableLines(script.code);
  const nameAdvice = names.length
    ? `В коде встречаются имена: ${names.map((name) => `<code>${escapeHtml(name)}</code>`).join(", ")}. Если переименуешь такой объект в Explorer, замени это же имя в строке WaitForChild/FindFirstChild. Humanoid — стандартный объект персонажа Roblox.`
    : "Если код ссылается на объект по имени, имя в Explorer должно в точности совпадать с текстом в WaitForChild или FindFirstChild. Сам объект script.Parent можно назвать как угодно, если код не ищет его по имени.";
  const changeAdvice = changes.length
    ? `Можно настроить значения в этих строках: ${changes.map((line) => `<code>${escapeHtml(line)}</code>`).join(" · ")}. Меняй число, цвет или текст справа, но сохраняй имя свойства слева.`
    : "Обычно можно менять числа и текст в кавычках. Не переименовывай переменные, свойства Roblox и функции, пока не заменил это имя во всех местах, где оно используется.";
  return `
    <article class="script-card" id="script-${script.id}" data-script-id="${script.id}">
      <div class="card-body">
        <div class="card-meta"><span class="category-tag">${category.name}</span></div>
        <h3>${script.title}</h3>
        <p class="card-description">${linkGuideTerms(script.description)}</p>
        ${related.length ? `<div class="related-scripts"><span>Связано:</span> ${related.map((item) => `<a href="#script-${item.id}" data-related-id="${item.id}">${item.title}</a>`).join(" · ")}</div>` : ""}
        <div class="tag-list">${script.tags.slice(0, 3).map((tag) => `<button class="tag" data-tag="${tag}" title="Искать: ${tag}">${tag}</button>`).join("")}</div>
      </div>
      <div class="card-footer">
        <button class="expand-button" data-action="toggle" aria-expanded="false"><span>Код и инструкция</span><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div>
      <div class="code-panel">
        ${related.length ? `<div class="related-scripts"><span>Связанные примеры</span> ${related.map((item) => `<a href="#script-${item.id}" data-related-id="${item.id}">${item.title}</a>`).join(" · ")}</div>` : ""}
        <div class="code-help">
          <section class="howto-block"><h4>Куда поместить</h4><p>${linkGuideTerms(exactPlacement(script))}</p></section>
          <section class="howto-block"><h4>Что создать перед запуском</h4><p>${linkGuideTerms(script.setup || defaultSetup(script.placement, script.code))}</p></section>
          <section class="howto-block"><h4>Имена объектов</h4><p>${nameAdvice}</p></section>
          <section class="howto-block"><h4>Что можно менять</h4><p>${changeAdvice}</p></section>
        </div>
        <div class="code-toolbar"><span>Luau · Roblox Studio</span><button class="copy-button" data-action="copy"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5.5" y="2.5" width="7.5" height="9.5" rx="1" stroke="currentColor" stroke-width="1.2"/><path d="M10.5 12.5v1H3V5h1" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Скопировать код</button></div>
        <pre><code>${escapeHtml(script.code)}</code></pre>
      </div>
    </article>
  `;
}

function render() {
  const query = normalize(searchInput.value);
  const words = query.split(/\s+/).filter(Boolean);
  const visible = scripts.filter((script) => {
    if (activeCategory !== "all" && script.category !== activeCategory) return false;
    const category = categoryById(script.category).name;
    const searchable = normalize([script.title, script.description, script.setup, script.placement, category, ...script.tags].join(" "));
    return words.every((word) => searchable.includes(word));
  });

  currentSection.textContent = categoryById(activeCategory).name;
  resultCount.textContent = `${visible.length} ${visible.length === 1 ? "скрипт" : visible.length > 1 && visible.length < 5 ? "скрипта" : "скриптов"}`;
  activeFilters.innerHTML = words.length ? `<span class="active-filter">Поиск: ${escapeHtml(query)} <button data-action="clear-search" aria-label="Очистить поиск">×</button></span>` : "";
  grid.innerHTML = visible.map(scriptCard).join("");
  emptyState.hidden = visible.length > 0;
  grid.hidden = visible.length === 0;
  renderNavigation();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2100);
}

async function copyCode(button) {
  const card = button.closest(".script-card");
  const script = scripts.find((item) => item.id === card.dataset.scriptId);
  try {
    await navigator.clipboard.writeText(script.code);
    showToast("Код скопирован. Можно вставить в Roblox Studio.");
  } catch {
    const temporary = document.createElement("textarea");
    temporary.value = script.code;
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";
    document.body.append(temporary);
    temporary.select();
    document.execCommand("copy");
    temporary.remove();
    showToast("Код скопирован.");
  }
}

nav.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  render();
});

searchInput.addEventListener("input", render);

grid.addEventListener("click", (event) => {
  const related = event.target.closest("[data-related-id]");
  if (related) {
    event.preventDefault();
    activeCategory = "all";
    searchInput.value = "";
    render();
    requestAnimationFrame(() => document.querySelector(`[data-script-id="${related.dataset.relatedId}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
    return;
  }
  const tag = event.target.closest("[data-tag]");
  if (tag) {
    searchInput.value = tag.dataset.tag;
    activeCategory = "all";
    render();
    searchInput.focus();
    return;
  }
  const action = event.target.closest("[data-action]");
  if (!action) return;
  if (action.dataset.action === "copy") {
    copyCode(action);
    return;
  }
  if (action.dataset.action === "toggle") {
    const card = action.closest(".script-card");
    const expanded = card.classList.toggle("expanded");
    action.setAttribute("aria-expanded", String(expanded));
    action.querySelector("span").textContent = expanded ? "Свернуть" : "Код и инструкция";
  }
});

activeFilters.addEventListener("click", (event) => {
  if (event.target.closest("[data-action='clear-search']")) {
    searchInput.value = "";
    render();
    searchInput.focus();
  }
});

document.querySelector("#reset-search").addEventListener("click", () => {
  searchInput.value = "";
  activeCategory = "all";
  render();
  searchInput.focus();
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && document.activeElement === searchInput) {
    searchInput.value = "";
    render();
    searchInput.blur();
  }
});

render();



