
pipeline {
    agent any

    environment {
        WEB_APP_URL = 'https://awesomeqa.com/ui/'
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Source code checked out from GitHub'
                sh 'git --version'
            }
        }

        stage('Build Docker Image') {
            steps {
                echo 'Building Playwright Docker image...'
                sh 'docker build -t playwright-opencart .'
            }
        }

        stage('Run E2E Tests') {
            steps {
                withCredentials([
                    string(credentialsId: 'fakestore-username', variable: 'USERNAME'),
                    string(credentialsId: 'fakestore-password', variable: 'PASSWORD')
                ]) {
                    sh '''
    set +x

    echo "Running Playwright E2E tests..."

    CONTAINER_NAME="playwright-opencart-$BUILD_NUMBER"

docker create \
    --name "$CONTAINER_NAME" \
    -e "USERNAME=$USERNAME" \
    -e "PASSWORD=$PASSWORD" \
    -e "WEB_APP_URL=$WEB_APP_URL" \
    playwright-opencart web

set +e
docker start -a "$CONTAINER_NAME"
TEST_EXIT_CODE=$?
set -e

mkdir -p "$WORKSPACE/custom-report"

docker cp "$CONTAINER_NAME:/app/custom-report/." \
    "$WORKSPACE/custom-report/" || {
        docker rm -f "$CONTAINER_NAME" >/dev/null 2>&1 || true
        echo "Failed to copy report from container"
        exit 1
    }

docker rm "$CONTAINER_NAME"

ls -lah "$WORKSPACE/custom-report"

REPORT_FILE=$(find "$WORKSPACE/custom-report" -maxdepth 1 -name 'report_*.html' -print -quit)

if [ -n "$REPORT_FILE" ]; then
    cp "$REPORT_FILE" "$WORKSPACE/custom-report/index.html"
else
    echo "ERROR: Playwright HTML report was not found!"
    exit 1
fi

exit "$TEST_EXIT_CODE"
'''
                }
            }
        }
    }

    post {
    always {
        publishHTML(target: [
            allowMissing: true,
            alwaysLinkToLastBuild: true,
            keepAll: true,
            reportDir: 'custom-report',
            reportFiles: 'index.html',
            reportName: 'Playwright HTML Report',
            reportTitles: 'Playwright Test Results'
        ])
    }

    success {
        echo 'Playwright tests and report publishing completed!'
    }

    failure {
        echo 'Pipeline failed. Check the console output and test report.'
    }
}
}
