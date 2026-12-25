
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

    mkdir -p "$WORKSPACE/custom-report"
    
    docker run --rm \
    -v "$WORKSPACE/custom-report:/app/custom-report" \
    -e "USERNAME=$USERNAME" \
    -e "PASSWORD=$PASSWORD" \
    -e "WEB_APP_URL=$WEB_APP_URL" \
    playwright-opencart web

    cp "$WORKSPACE"/custom-report/report_*.html "$WORKSPACE"/custom-report/index.html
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
