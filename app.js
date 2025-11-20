document.getElementById("start-button").addEventListener("click", startPlan);
document.getElementById("stop-button").addEventListener("click", stopTimer);

let pomodoroTimer;
let workMinutes = 25;
let breakMinutes = 5;
let remainingTime = workMinutes * 60;

async function startPlan() {
    const task = document.getElementById("task").value;
    const totalTime = parseInt(document.getElementById("total-time").value);

    if (!task || !totalTime || totalTime < workMinutes) {
        alert("请输入有效的任务和总时间。");
        return;
    }

    // 显示番茄钟计时器并隐藏输入框
    document.getElementById("pomodoro-timer").classList.remove("hidden");
    document.getElementById("task").style.display = "none";
    document.getElementById("total-time").style.display = "none";
    document.getElementById("start-button").style.display = "none";

    // 开始进行番茄钟计时
    startPomodoro(totalTime);
}

async function startPomodoro(totalTime) {
    // 根据总时间计算需要几个番茄钟
    const numPomodoros = Math.floor(totalTime / (workMinutes + breakMinutes));
    const task = document.getElementById("task").value;

    // 调用Dify API，生成学习计划
    const response = await fetch('https://api.dify.ai/v1', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer app-B9KRGlNx6lX4klT4xqmpZWzp'
        },
        body: JSON.stringify({
            prompt: `为任务"${task}"创建学习计划，总时长为${totalTime}分钟，分为${numPomodoros}个番茄钟。`,
            stream: true
        })
    });

    const plan = await response.json();
    console.log(plan);

    // 显示学习计划
    let planHtml = "<h3>学习计划：</h3><ul>";
    plan.data.forEach(step => {
        planHtml += `<li>${step.text}</li>`;
    });
    planHtml += "</ul>";
    document.getElementById("plan").innerHTML = planHtml;

    // 开始番茄钟计时
    pomodoroTimer = setInterval(updateTimer, 1000);
}

function updateTimer() {
    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;
    document.getElementById("time-left").textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

    if (remainingTime <= 0) {
        clearInterval(pomodoroTimer);
        alert("番茄钟时间完成！休息一下吧。");
        remainingTime = breakMinutes * 60; // 转到休息时间
        startBreakTimer();
    } else {
        remainingTime--;
    }
}

function startBreakTimer() {
    document.getElementById("timer-label").textContent = "休息时间";
    pomodoroTimer = setInterval(updateBreakTimer, 1000);
}

function updateBreakTimer() {
    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;
    document.getElementById("time-left").textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

    if (remainingTime <= 0) {
        clearInterval(pomodoroTimer);
        alert("休息时间完成！准备开始下一个番茄钟。");
        remainingTime = workMinutes * 60; // 重置为工作时间
        document.getElementById("timer-label").textContent = "工作时间";
    } else {
        remainingTime--;
    }
}

function stopTimer() {
    clearInterval(pomodoroTimer);
    document.getElementById("pomodoro-timer").classList.add("hidden");
    document.getElementById("task").style.display = "block";
    document.getElementById("total-time").style.display = "block";
    document.getElementById("start-button").style.display = "block";
}
